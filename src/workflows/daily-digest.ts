import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { collectAiHotspots } from "../collectors/ai";
import { collectGithubHotspots } from "../collectors/github";
import { collectWorldNews } from "../collectors/news";
import { collectTechNews } from "../collectors/tech";
import { sendDigestEmail, sendFailureAlertEmail } from "../notifiers/email";
import { deduplicateAndRankCandidates } from "../pipeline/dedup";
import {
  buildFallbackDigest,
  generateDailyDigestContent,
} from "../pipeline/editorial";
import { generateDailyStudyModule } from "../pipeline/study";
import {
  finishWorkflowRun,
  getNextIssueNumber,
  getRecentSeenHashes,
  getRepoStarHistory,
  markItemsSeen,
  recordWorkflowRunStart,
  saveDigest,
  saveRepoSnapshots,
  updateDigestEmailStatus,
} from "../storage/repository";
import { renderDigestEmail } from "../templates/email";
import type { AppEnv, DigestWorkflowParams } from "../types";
import { formatDisplayDateZh, getDigestDate } from "../utils/date";

export class DailyDigestWorkflow extends WorkflowEntrypoint<
  AppEnv,
  DigestWorkflowParams
> {
  async run(
    event: WorkflowEvent<DigestWorkflowParams>,
    step: WorkflowStep
  ): Promise<Record<string, unknown>> {
    const payload = event.payload ?? { triggerType: "cron" as const };
    const tzOffset = Number(this.env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
    const digestDate = payload.digestDate || getDigestDate(tzOffset);
    const dedupDays = Number(this.env.DEDUP_DAYS ?? "10") || 10;
    const workflowId = event.instanceId;

    await step.do("record-run-start", async () => {
      await recordWorkflowRunStart(
        this.env.DB,
        workflowId,
        digestDate,
        payload.triggerType
      );
    });

    try {
      // Step 1: Collect from all four domains with independent retries
      const githubCollected = await step.do(
        "collect-github-hotspots",
        {
          retries: { limit: 3, delay: "5 seconds", backoff: "exponential" },
          timeout: "60 seconds",
        },
        async () => collectGithubHotspots(this.env.GITHUB_TOKEN)
      );

      const aiCollected = await step.do(
        "collect-ai-hotspots",
        {
          retries: { limit: 3, delay: "5 seconds", backoff: "exponential" },
          timeout: "60 seconds",
        },
        async () => collectAiHotspots()
      );

      const techCollected = await step.do(
        "collect-tech-news",
        {
          retries: { limit: 3, delay: "5 seconds", backoff: "exponential" },
          timeout: "60 seconds",
        },
        async () => collectTechNews()
      );

      const newsCollected = await step.do(
        "collect-world-news",
        {
          retries: { limit: 3, delay: "5 seconds", backoff: "exponential" },
          timeout: "60 seconds",
        },
        async () => collectWorldNews()
      );

      // Step 2: Deduplicate against recent D1 history, rank candidates, and record daily GitHub snapshots
      const candidates = await step.do("deduplicate-and-rank", async () => {
        const seenHashes = payload.skipDedup
          ? new Set<string>()
          : await getRecentSeenHashes(this.env.DB, dedupDays);

        const ranked = deduplicateAndRankCandidates(
          {
            github: githubCollected.items,
            ai: aiCollected.items,
            tech: techCollected.items,
            news: newsCollected.items,
          },
          seenHashes
        );

        // Record daily GitHub snapshots for all collected repos so 7-day star trend charts build over time
        await saveRepoSnapshots(
          this.env.DB,
          githubCollected.items.map((item) => ({
            name: item.title,
            stars: item.meta?.stars,
            todayStars: item.meta?.todayStars,
            forks: item.meta?.forks,
            language: item.meta?.language,
            license: item.meta?.license,
            url: item.url,
          })),
          digestDate
        );

        return ranked;
      });

      const issueNumber = await step.do("compute-issue-number", async () =>
        getNextIssueNumber(this.env.DB, digestDate)
      );

      // Step 3: Curate and write the structured editorial JSON using LLM (with safe fallback)
      let editorial;
      try {
        editorial = await step.do(
          "generate-editorial-digest",
          {
            retries: { limit: 3, delay: "10 seconds", backoff: "exponential" },
            timeout: "3 minutes",
          },
          async () =>
            generateDailyDigestContent(this.env, {
              digestDate,
              issueNumber,
              candidates: {
                github: candidates.github,
                ai: candidates.ai,
                tech: candidates.tech,
                news: candidates.news,
              },
            })
        );
      } catch (llmError) {
        console.error(
          JSON.stringify({
            message: "editorial_llm_exhausted_using_fallback",
            digestDate,
            workflowId,
            error: llmError instanceof Error ? llmError.message : String(llmError),
          })
        );
        editorial = await step.do("build-deterministic-fallback", async () =>
          buildFallbackDigest({
            digestDate,
            displayDate: formatDisplayDateZh(digestDate),
            issueNumber,
            candidates: {
              github: candidates.github,
              ai: candidates.ai,
              tech: candidates.tech,
              news: candidates.news,
            },
          })
        );
      }

      // Step 3.5: Enrich today's LeetCode Hot 100 (2 problems) + Java backend study module
      const studyModule = await step.do(
        "generate-daily-study-module",
        {
          retries: { limit: 2, delay: "5 seconds", backoff: "exponential" },
          timeout: "90 seconds",
        },
        async () => generateDailyStudyModule(this.env, digestDate)
      );
      editorial.content.studyModule = studyModule;

      // Step 4: Render React Email HTML/text and persist archive + dedup records to D1
      const rendered = await step.do("render-and-persist-digest", async () => {
        const repoTrends = await getRepoStarHistory(
          this.env.DB,
          editorial.content.github.map((g) => g.name),
          digestDate,
          7
        );

        const email = await renderDigestEmail(editorial.content, {
          siteTitle: this.env.SITE_TITLE || "每日热点简报",
          siteSubtitle:
            this.env.SITE_SUBTITLE || "GitHub · AI · 技术资讯 · 全球时事精选",
          siteUrl: this.env.SITE_URL || "https://daily.yourdomain.com",
          repoTrends,
        });

        await saveDigest(this.env.DB, {
          id: crypto.randomUUID(),
          content: editorial.content,
          htmlContent: email.html,
          textContent: email.text,
          llmProvider: editorial.llmProvider,
          llmModel: editorial.llmModel,
          workflowInstanceId: workflowId,
          emailStatus: payload.dryRun ? "skipped" : "pending",
        });

        if (!payload.dryRun) {
          await markItemsSeen(this.env.DB, editorial.selectedRawItems, digestDate);
        }

        return {
          subject: email.subject,
          html: email.html,
          text: email.text,
        };
      });

      // Step 5: Send email unless running in dryRun mode
      let emailResult: { status: string; provider?: string; messageId?: string | null } = {
        status: "skipped",
      };

      if (!payload.dryRun) {
        emailResult = await step.do(
          "send-digest-email",
          {
            retries: { limit: 3, delay: "15 seconds", backoff: "exponential" },
            timeout: "60 seconds",
          },
          async () => {
            try {
              const sent = await sendDigestEmail(this.env, rendered);
              await updateDigestEmailStatus(
                this.env.DB,
                digestDate,
                "sent",
                sent.messageId,
                null
              );
              return {
                status: "sent",
                provider: sent.provider,
                messageId: sent.messageId,
              };
            } catch (sendErr) {
              const errMsg =
                sendErr instanceof Error ? sendErr.message : String(sendErr);
              await updateDigestEmailStatus(
                this.env.DB,
                digestDate,
                "failed",
                null,
                errMsg
              );
              throw sendErr;
            }
          }
        );
      }

      const summaryStats = {
        digestDate,
        issueNumber,
        dryRun: Boolean(payload.dryRun),
        llmProvider: editorial.llmProvider,
        llmModel: editorial.llmModel,
        dedupStats: candidates.stats,
        publishedCounts: {
          github: editorial.content.github.length,
          ai: editorial.content.ai.length,
          tech: editorial.content.tech?.length ?? 0,
          news: editorial.content.news.length,
        },
        email: emailResult,
        sources: {
          github: githubCollected.sourceStats,
          ai: aiCollected.sourceStats,
          tech: techCollected.sourceStats,
          news: newsCollected.sourceStats,
        },
      };

      await step.do("record-run-finish", async () => {
        await finishWorkflowRun(this.env.DB, workflowId, "succeeded", summaryStats);
      });

      console.log(
        JSON.stringify({
          message: "daily_digest_workflow_succeeded",
          workflowId,
          digestDate,
          issueNumber,
          emailStatus: emailResult.status,
          llmModel: editorial.llmModel,
        })
      );

      return summaryStats;
    } catch (fatalErr) {
      const errorMessage =
        fatalErr instanceof Error ? fatalErr.message : String(fatalErr);

      await step.do("record-run-failure", async () => {
        await finishWorkflowRun(
          this.env.DB,
          workflowId,
          "failed",
          undefined,
          errorMessage
        );
        if (!payload.dryRun) {
          await sendFailureAlertEmail(this.env, {
            digestDate,
            workflowId,
            error: errorMessage,
          });
        }
      });

      throw fatalErr;
    }
  }
}
