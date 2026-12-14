import { applyD1Migrations } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { saveDigest, saveRepoSnapshots } from "../src/storage/repository";
import { renderDigestEmail } from "../src/templates/email";
import type {
  DigestContent,
  DigestHistoryStat,
  RepoTrendSeries,
} from "../src/types";

describe("Worker HTTP, React Email & D1 Archive Integration", () => {
  beforeAll(async () => {
    const migrations = (
      env as unknown as {
        TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1];
      }
    ).TEST_MIGRATIONS;
    await applyD1Migrations(env.DB, migrations);
  });

  it("responds to /api/health", async () => {
    const res = await exports.default.fetch("http://example.com/api/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      llmProvider: string;
      emailProvider: string;
    };
    expect(body.ok).toBe(true);
    expect(body.llmProvider).toBe("workers-ai");
    expect(body.emailProvider).toBe("cloudflare");
  });

  it("serves shadcn/ui SPA shell and returns null latest before any digests are stored", async () => {
    const latestRes = await exports.default.fetch(
      "http://example.com/api/digests/latest"
    );
    expect(latestRes.status).toBe(200);
    const latestData = (await latestRes.json()) as {
      latest: unknown;
      totalIssues: number;
    };
    expect(latestData.latest).toBeNull();
    expect(latestData.totalIssues).toBe(0);

    const spaRes = await exports.default.fetch("http://example.com/");
    expect(spaRes.status).toBe(200);
    const html = await spaRes.text();
    expect(html).toContain('id="root"');
  });

  it("protects /api/admin/* endpoints with Bearer ADMIN_TOKEN", async () => {
    const unauth = await exports.default.fetch("http://example.com/api/admin/runs");
    expect(unauth.status).toBe(401);

    const wrong = await exports.default.fetch("http://example.com/api/admin/runs", {
      headers: { Authorization: "Bearer wrong-token" },
    });
    expect(wrong.status).toBe(401);

    const ok = await exports.default.fetch("http://example.com/api/admin/runs", {
      headers: { Authorization: "Bearer test-secret-admin-token" },
    });
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as { runs: unknown[] };
    expect(Array.isArray(body.runs)).toBe(true);
  });

  it("serves saved digests, React Email previews, archive search, and D1 trend analytics", async () => {
    const content: DigestContent = {
      digestDate: "2026-12-07",
      displayDate: "2026年12月7日 星期一",
      issueNumber: 1,
      readTimeMinutes: 5,
      headline: "Cloudflare 边缘智能体工具升温，多模态推理加速普及",
      editorLead:
        "本期聚焦开源 Agent 基础设施、最新开源多模态模型进展、后端工程生态及全球科技监管动向。",
      topHighlights: [
        {
          title: "Cloudflare Agents SDK 获高关注",
          category: "开源趋势",
          summary: "边缘持久化智能体架构引发开发者热议。",
          anchorId: "sec-github",
        },
      ],
      github: [
        {
          itemId: "gh-1",
          name: "cloudflare/agents",
          tagline: "在 Cloudflare Workers 上构建持久化 AI 智能体",
          highlights: "原生集成 Durable Objects 与定时调度，适合零运维在线服务。",
          coreFeatures: ["Durable Objects", "定时调度", "WebSocket"],
          useCases: "边缘 AI 助手与自动化工作流",
          devPerspective: "单 Worker 承载状态与通信，大幅降低部署复杂度。",
          tags: ["TypeScript", "Cloudflare"],
          url: "https://github.com/cloudflare/agents",
          releaseUrl: "https://github.com/cloudflare/agents/releases",
          source: "GitHub Trending",
          stars: 12345,
          todayStars: 420,
          growthRate: 3.52,
          forks: 860,
          language: "TypeScript",
          license: "MIT",
        },
      ],
      ai: [
        {
          itemId: "ai-1",
          title: "新一代开源轻量推理模型发布，边缘推理成本大幅下降",
          subCategory: "大模型发布",
          summary:
            "新模型在 26B 参数规模下提供 256K 上下文窗口与低延迟结构化输出。",
          keyMetrics: [
            { label: "参数规模", value: "26B" },
            { label: "上下文窗口", value: "256K" },
          ],
          impact: "中小团队无需昂贵算力即可在边缘节点运行高质量自动化工作流。",
          devFocus: "支持标准 OpenAI 兼容 JSON Schema 输出。",
          tags: ["开源模型", "推理"],
          url: "https://example.com/ai-1",
          source: "Hugging Face Blog",
        },
      ],
      tech: [
        {
          itemId: "tc-1",
          title: "Spring Boot 虚拟线程连接池优化指南发布",
          subCategory: "后端与 Java",
          summary: "官方发布虚拟线程高并发调优实践。",
          impact: "降低高 I/O 场景内存与容器成本。",
          tags: ["Java", "Spring Boot"],
          url: "https://example.com/tech-1",
          source: "Spring Blog",
        },
      ],
      news: [
        {
          itemId: "nw-1",
          title: "全球主要经济体发布新一轮数字基础设施投资计划",
          subCategory: "科技政策",
          summary:
            "多国宣布加大清洁电力与数据中心互联建设力度，以应对算力能耗增长。",
          perspectives: "产业界期待审批提速，监管方强调能效透明与电网稳定。",
          impact: "能源基础设施正成为下一阶段科技竞争的关键底座。",
          tags: ["宏观", "基础设施"],
          url: "https://example.com/news-1",
          source: "BBC World",
        },
      ],
      deepDive: {
        title: "边缘无服务器与 AI Agent 的结合趋势",
        category: "开源生态",
        sourceItemId: "gh-1",
        sourceUrl: "https://github.com/cloudflare/agents",
        sourceName: "GitHub Trending",
        summary: "持久化边缘对象正在改变 AI Agent 的部署与成本模型。",
        timeline: [
          { date: "背景", event: "无状态函数难以维护长对话与定时调度。" },
          { date: "今日进展", event: "cloudflare/agents 等方案提供原生状态原语。" },
        ],
        keyAngles: [
          { angle: "工程维度", detail: "省去独立 Redis 与消息队列运维。" },
        ],
        takeaway: "有状态边缘计算与工作流引擎将成为自动化 Agent 标配。",
      },
      dailyTakeaway:
        "算力效率与基础设施成本的双重优化，正在把 AI 自动化工具推向个人开发者的日常标配。",
      sourceList: ["GitHub Trending", "Hugging Face Blog", "Spring Blog", "BBC World"],
      generatedAt: "2026-12-07T00:01:00Z",
    };

    await saveRepoSnapshots(
      env.DB,
      [
        {
          name: "cloudflare/agents",
          stars: 11925,
          todayStars: 310,
          forks: 830,
          language: "TypeScript",
          license: "MIT",
          url: "https://github.com/cloudflare/agents",
        },
      ],
      "2026-12-06"
    );
    await saveRepoSnapshots(
      env.DB,
      content.github,
      "2026-12-07"
    );

    const email = await renderDigestEmail(content, {
      siteTitle: "每日热点简报",
      siteSubtitle: "GitHub · AI · 技术资讯 · 全球时事精选",
      siteUrl: "https://daily.example.com",
    });

    await saveDigest(env.DB, {
      id: "digest-test-1",
      content,
      htmlContent: email.html,
      textContent: email.text,
      llmProvider: "workers-ai",
      llmModel: "@cf/openai/gpt-oss-120b",
      emailStatus: "sent",
    });

    const latestRes = await exports.default.fetch(
      "http://example.com/api/digests/latest"
    );
    expect(latestRes.status).toBe(200);
    const latestPayload = (await latestRes.json()) as {
      totalIssues: number;
      latest: {
        digestDate: string;
        content: DigestContent;
        repoTrends: RepoTrendSeries[];
      };
    };
    expect(latestPayload.totalIssues).toBe(1);
    expect(latestPayload.latest.digestDate).toBe("2026-12-07");
    expect(latestPayload.latest.content.tech).toHaveLength(1);
    expect(latestPayload.latest.repoTrends[0]?.points).toHaveLength(2);

    const emailPreviewRes = await exports.default.fetch(
      "http://example.com/digest/2026-12-07/email"
    );
    expect(emailPreviewRes.status).toBe(200);
    const emailHtml = await emailPreviewRes.text();
    expect(emailHtml).toContain("每日热点简报");
    expect(emailHtml).toContain("cloudflare/agents");
    expect(emailHtml).toContain("GitHub 热门项目今日增长排行");

    const searchRes = await exports.default.fetch(
      "http://example.com/api/digests?q=" + encodeURIComponent("多模态")
    );
    expect(searchRes.status).toBe(200);
    const searchData = (await searchRes.json()) as {
      items: Array<{ digest_date: string }>;
      total: number;
    };
    expect(searchData.total).toBe(1);
    expect(searchData.items[0]?.digest_date).toBe("2026-12-07");

    const apiRes = await exports.default.fetch(
      "http://example.com/api/digests/2026-12-07"
    );
    expect(apiRes.status).toBe(200);
    const apiData = (await apiRes.json()) as {
      digestDate: string;
      issueNumber: number;
      content: DigestContent;
    };
    expect(apiData.digestDate).toBe("2026-12-07");
    expect(apiData.issueNumber).toBe(1);
    expect(apiData.content.github).toHaveLength(1);
    expect(apiData.content.studyModule?.leetcode).toHaveLength(2);
    expect(apiData.content.studyModule?.javaTopics).toHaveLength(3);

    const studyBankRes = await exports.default.fetch(
      "http://example.com/api/study/bank?date=2026-12-14"
    );
    expect(studyBankRes.status).toBe(200);
    const studyBankData = (await studyBankRes.json()) as {
      leetcodeTotal: number;
      leetcode: Array<{ number: number }>;
      javaDomains: string[];
      javaTopics: Array<{ id: string }>;
      today: { leetcode: Array<{ number: number }>; javaTopics: Array<{ id: string }> };
    };
    expect(studyBankData.leetcodeTotal).toBe(100);
    expect(studyBankData.leetcode).toHaveLength(100);
    expect(studyBankData.javaDomains).toHaveLength(10);
    expect(studyBankData.javaTopics.length).toBeGreaterThanOrEqual(40);
    expect(studyBankData.today.leetcode).toHaveLength(2);
    expect(studyBankData.today.javaTopics).toHaveLength(3);

    const trendsRes = await exports.default.fetch("http://example.com/api/trends");
    expect(trendsRes.status).toBe(200);
    const trendsData = (await trendsRes.json()) as {
      totalIssues: number;
      historyStats: DigestHistoryStat[];
      topRepos: Array<{ repoName: string; appearances: number }>;
    };
    expect(trendsData.totalIssues).toBe(1);
    expect(trendsData.historyStats[0]?.totalTodayStars).toBe(420);
    expect(trendsData.topRepos[0]?.repoName).toBe("cloudflare/agents");
    expect(trendsData.topRepos[0]?.appearances).toBe(2);

    const notFoundApi = await exports.default.fetch(
      "http://example.com/api/digests/1999-01-01"
    );
    expect(notFoundApi.status).toBe(404);
  });
});
