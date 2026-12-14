import { Hono } from "hono";
import { z } from "zod";
import { collectAiHotspots } from "./collectors/ai";
import { collectGithubHotspots } from "./collectors/github";
import { collectWorldNews } from "./collectors/news";
import { collectTechNews } from "./collectors/tech";
import { deduplicateAndRankCandidates } from "./pipeline/dedup";
import {
  buildDeterministicStudyModule,
  getFullStudyBank,
} from "./pipeline/study";
import {
  getAdjacentDigestDates,
  getDigestByDate,
  getDigestHistoryStats,
  getIssueNumber,
  getLatestDigest,
  getRecentSeenHashes,
  getRepoStarHistory,
  getTopTrackedRepos,
  listDigests,
  listWorkflowRuns,
} from "./storage/repository";
import type {
  AppEnv,
  DigestContent,
  DigestRecord,
  DigestWorkflowParams,
} from "./types";
import { timingSafeVerifyToken } from "./utils/crypto";
import { getDigestDate } from "./utils/date";

export { DailyDigestWorkflow } from "./workflows/daily-digest";

const DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const TriggerBodySchema = z
  .object({
    digestDate: z.string().regex(DATE_PARAM_REGEX).optional(),
    dryRun: z.boolean().optional(),
    skipDedup: z.boolean().optional(),
  })
  .optional();

function parseDigestContent(json: string): DigestContent {
  return JSON.parse(json) as DigestContent;
}

function getSiteMeta(env: AppEnv) {
  return {
    siteTitle: env.SITE_TITLE || "每日热点简报",
    siteSubtitle: env.SITE_SUBTITLE || "GitHub · AI · 技术资讯 · 全球时事精选",
  };
}

async function buildDigestDetailPayload(
  env: AppEnv,
  record: DigestRecord
) {
  const content = parseDigestContent(record.content_json);
  const repoNames = content.github.map((g) => g.name);
  const [issueNumber, adjacent, repoTrends, historyStats] = await Promise.all([
    content.issueNumber
      ? Promise.resolve(content.issueNumber)
      : getIssueNumber(env.DB, record.digest_date),
    getAdjacentDigestDates(env.DB, record.digest_date),
    getRepoStarHistory(env.DB, repoNames, record.digest_date, 7),
    getDigestHistoryStats(env.DB, 14),
  ]);

  return {
    id: record.id,
    digestDate: record.digest_date,
    issueNumber,
    emailStatus: record.email_status,
    llmProvider: record.llm_provider,
    llmModel: record.llm_model,
    createdAt: record.created_at,
    content: {
      ...content,
      issueNumber,
      tech: content.tech ?? [],
      studyModule:
        content.studyModule ?? buildDeterministicStudyModule(record.digest_date),
    },
    prevDate: adjacent.prevDate,
    nextDate: adjacent.nextDate,
    repoTrends,
    historyStats,
    siteMeta: getSiteMeta(env),
  };
}

const app = new Hono<{ Bindings: AppEnv }>();

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      message: "unhandled_http_error",
      path: c.req.path,
      method: c.req.method,
      error: err instanceof Error ? err.message : String(err),
    })
  );
  if (c.req.path.startsWith("/api/")) {
    return c.json({ error: "Internal server error" }, 500);
  }
  return c.text("Internal server error", 500);
});

// ==================== Email Original HTML Preview ====================

app.get("/digest/:date/email", async (c) => {
  const date = c.req.param("date");
  if (!DATE_PARAM_REGEX.test(date)) {
    return c.text("Invalid date format", 400);
  }
  const record = await getDigestByDate(c.env.DB, date);
  if (!record) {
    return c.text("Digest not found", 404);
  }
  return c.html(record.html_content);
});

// ==================== Public JSON API ====================

app.get("/api/health", (c) => {
  return c.json({
    ok: true,
    service: "daily-brief",
    llmProvider: c.env.LLM_PROVIDER || "workers-ai",
    emailProvider: c.env.EMAIL_PROVIDER || "cloudflare",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/digests/latest", async (c) => {
  const siteMeta = getSiteMeta(c.env);
  const [latestRecord, listResult, historyStats] = await Promise.all([
    getLatestDigest(c.env.DB),
    listDigests(c.env.DB, { limit: 10, offset: 0 }),
    getDigestHistoryStats(c.env.DB, 14),
  ]);

  const latest = latestRecord
    ? await buildDigestDetailPayload(c.env, latestRecord)
    : null;

  return c.json({
    siteMeta,
    latest,
    recent: listResult.items,
    totalIssues: listResult.total,
    historyStats,
  });
});

app.get("/api/digests", async (c) => {
  const query = (c.req.query("q") ?? "").trim();
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(c.req.query("limit") ?? "20", 10) || 20)
  );
  const offset = Math.max(0, Number.parseInt(c.req.query("offset") ?? "0", 10) || 0);
  const result = await listDigests(c.env.DB, { limit, offset, query });
  return c.json(result);
});

app.get("/api/digests/:date", async (c) => {
  const date = c.req.param("date");
  if (!DATE_PARAM_REGEX.test(date)) {
    return c.json({ error: "Invalid date format, expected YYYY-MM-DD" }, 400);
  }
  const record = await getDigestByDate(c.env.DB, date);
  if (!record) {
    return c.json({ error: "Digest not found" }, 404);
  }
  const payload = await buildDigestDetailPayload(c.env, record);
  return c.json(payload);
});

app.get("/api/trends", async (c) => {
  const siteMeta = getSiteMeta(c.env);
  const [listResult, historyStats, topRepos] = await Promise.all([
    listDigests(c.env.DB, { limit: 1, offset: 0 }),
    getDigestHistoryStats(c.env.DB, 14),
    getTopTrackedRepos(c.env.DB, 12),
  ]);

  const latestDate =
    historyStats[historyStats.length - 1]?.digestDate || getDigestDate(8);
  const repoTrends = await getRepoStarHistory(
    c.env.DB,
    topRepos.slice(0, 5).map((r) => r.repoName),
    latestDate,
    7
  );

  return c.json({
    siteMeta,
    totalIssues: listResult.total,
    historyStats,
    topRepos,
    repoTrends,
  });
});

app.get("/api/study/bank", (c) => {
  const tzOffset = Number(c.env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
  const requestedDate = (c.req.query("date") ?? "").trim();
  const digestDate = DATE_PARAM_REGEX.test(requestedDate)
    ? requestedDate
    : getDigestDate(tzOffset);
  return c.json({
    siteMeta: getSiteMeta(c.env),
    ...getFullStudyBank(digestDate),
  });
});

// ==================== Admin API (Bearer ADMIN_TOKEN) ====================

app.use("/api/admin/*", async (c, next) => {
  const expectedToken = c.env.ADMIN_TOKEN?.trim();
  if (!expectedToken) {
    return c.json(
      { error: "ADMIN_TOKEN secret is not configured on this Worker" },
      503
    );
  }

  const authHeader = c.req.header("Authorization") ?? "";
  const providedToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  const valid = await timingSafeVerifyToken(providedToken, expectedToken);
  if (!valid) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  await next();
});

app.post("/api/admin/trigger", async (c) => {
  let rawBody: unknown = undefined;
  const contentLength = c.req.header("content-length");
  if (contentLength !== "0") {
    try {
      rawBody = await c.req.json();
    } catch {
      rawBody = undefined;
    }
  }

  const parsed = TriggerBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.issues },
      400
    );
  }

  const tzOffset = Number(c.env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
  const digestDate = parsed.data?.digestDate || getDigestDate(tzOffset);
  const workflowParams: DigestWorkflowParams = {
    triggerType: "manual",
    digestDate,
    dryRun: parsed.data?.dryRun ?? false,
    skipDedup: parsed.data?.skipDedup ?? false,
  };

  const instance = await c.env.DAILY_DIGEST_WORKFLOW.create({
    id: `manual-${digestDate}-${crypto.randomUUID().slice(0, 8)}`,
    params: workflowParams,
  });

  console.log(
    JSON.stringify({
      message: "manual_workflow_triggered",
      workflowId: instance.id,
      digestDate,
      dryRun: workflowParams.dryRun,
    })
  );

  return c.json(
    {
      accepted: true,
      workflowId: instance.id,
      params: workflowParams,
    },
    202
  );
});

app.get("/api/admin/workflows/:id", async (c) => {
  const id = c.req.param("id");
  const instance = await c.env.DAILY_DIGEST_WORKFLOW.get(id);
  const status = await instance.status();
  return c.json({ workflowId: id, status });
});

app.get("/api/admin/runs", async (c) => {
  const limit = Number.parseInt(c.req.query("limit") ?? "20", 10) || 20;
  const runs = await listWorkflowRuns(c.env.DB, limit);
  return c.json({ runs });
});

/**
 * Diagnostic endpoint to inspect live source collection and deduplication without
 * invoking LLM or sending email.
 */
app.get("/api/admin/sources/check", async (c) => {
  const dedupDays = Number(c.env.DEDUP_DAYS ?? "10") || 10;
  const [github, ai, tech, news, seen] = await Promise.all([
    collectGithubHotspots(c.env.GITHUB_TOKEN),
    collectAiHotspots(),
    collectTechNews(),
    collectWorldNews(),
    getRecentSeenHashes(c.env.DB, dedupDays),
  ]);

  const candidates = deduplicateAndRankCandidates(
    {
      github: github.items,
      ai: ai.items,
      tech: tech.items,
      news: news.items,
    },
    seen
  );

  return c.json({
    stats: candidates.stats,
    sources: {
      github: github.sourceStats,
      ai: ai.sourceStats,
      tech: tech.sourceStats,
      news: news.sourceStats,
    },
    sampleTitles: {
      github: candidates.github.slice(0, 5).map((i) => i.title),
      ai: candidates.ai.slice(0, 5).map((i) => i.title),
      tech: candidates.tech.slice(0, 5).map((i) => i.title),
      news: candidates.news.slice(0, 5).map((i) => i.title),
    },
  });
});

// ==================== Static Assets / React + shadcn/ui SPA Fallback ====================

app.all("*", async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text(
    "Web frontend assets not built yet. Run `npm run build` first.",
    503
  );
});

export default {
  async fetch(request: Request, env: AppEnv, ctx: ExecutionContext): Promise<Response> {
    return app.fetch(request, env, ctx);
  },

  async scheduled(
    controller: ScheduledController,
    env: AppEnv,
    ctx: ExecutionContext
  ): Promise<void> {
    const tzOffset = Number(env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
    const digestDate = getDigestDate(tzOffset, new Date(controller.scheduledTime));
    const instanceId = `cron-${digestDate}-${crypto.randomUUID().slice(0, 6)}`;

    const task = (async () => {
      const instance = await env.DAILY_DIGEST_WORKFLOW.create({
        id: instanceId,
        params: {
          triggerType: "cron",
          digestDate,
          dryRun: false,
          skipDedup: false,
        },
      });
      console.log(
        JSON.stringify({
          message: "cron_workflow_started",
          cron: controller.cron,
          digestDate,
          workflowId: instance.id,
        })
      );
    })();

    ctx.waitUntil(task);
    await task;
  },
} satisfies ExportedHandler<AppEnv>;
