import { applyD1Migrations } from "cloudflare:test";
import { env, exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { saveDigest } from "../src/storage/repository";
import { renderDigestEmail } from "../src/templates/email";
import type { DigestContent } from "../src/types";

describe("Worker HTTP & D1 Archive Integration", () => {
  beforeAll(async () => {
    const migrations = (env as unknown as { TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1] })
      .TEST_MIGRATIONS;
    await applyD1Migrations(env.DB, migrations);
  });

  it("responds to /api/health", async () => {
    const res = await exports.default.fetch("http://example.com/api/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; llmProvider: string; emailProvider: string };
    expect(body.ok).toBe(true);
    expect(body.llmProvider).toBe("workers-ai");
    expect(body.emailProvider).toBe("cloudflare");
  });

  it("renders empty state before any digests are stored", async () => {
    const res = await exports.default.fetch("http://example.com/");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("还没有生成第一期简报");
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

  it("serves saved digests across home, detail, email preview, archive search, and JSON API", async () => {
    const content: DigestContent = {
      digestDate: "2026-12-07",
      displayDate: "2026年12月7日 星期一",
      headline: "Cloudflare 边缘智能体工具升温，多模态推理加速普及",
      editorLead: "本期聚焦开源 Agent 基础设施、最新开源多模态模型进展及全球科技监管动向。",
      github: [
        {
          itemId: "gh-1",
          name: "cloudflare/agents",
          tagline: "在 Cloudflare Workers 上构建持久化 AI 智能体",
          highlights: "原生集成 Durable Objects 与定时调度，适合零运维在线服务。",
          tags: ["TypeScript", "Cloudflare"],
          url: "https://github.com/cloudflare/agents",
          source: "GitHub Trending",
          stars: 12345,
          todayStars: 420,
          language: "TypeScript",
        },
      ],
      ai: [
        {
          itemId: "ai-1",
          title: "新一代开源轻量推理模型发布，边缘推理成本大幅下降",
          summary: "新模型在 26B 参数规模下提供 256K 上下文窗口与低延迟结构化输出。",
          impact: "中小团队无需昂贵算力即可在边缘节点运行高质量自动化工作流。",
          tags: ["开源模型", "推理"],
          url: "https://example.com/ai-1",
          source: "Hugging Face Blog",
        },
      ],
      news: [
        {
          itemId: "nw-1",
          title: "全球主要经济体发布新一轮数字基础设施投资计划",
          summary: "多国宣布加大清洁电力与数据中心互联建设力度，以应对算力能耗增长。",
          impact: "能源基础设施正成为下一阶段科技竞争的关键底座。",
          tags: ["宏观", "基础设施"],
          url: "https://example.com/news-1",
          source: "BBC World",
        },
      ],
      dailyTakeaway: "算力效率与基础设施成本的双重优化，正在把 AI 自动化工具推向个人开发者的日常标配。",
      generatedAt: "2026-12-07T00:01:00Z",
    };

    const email = renderDigestEmail(content, {
      siteTitle: "每日热点简报",
      siteSubtitle: "GitHub · AI · 全球时事精选",
      siteUrl: "https://daily.example.com",
    });

    await saveDigest(env.DB, {
      id: "digest-test-1",
      content,
      htmlContent: email.html,
      textContent: email.text,
      llmProvider: "workers-ai",
      llmModel: "@cf/google/gemma-4-26b-a4b-it",
      emailStatus: "sent",
    });

    const homeRes = await exports.default.fetch("http://example.com/");
    expect(homeRes.status).toBe(200);
    const homeHtml = await homeRes.text();
    expect(homeHtml).toContain("cloudflare/agents");
    expect(homeHtml).toContain("Cloudflare 边缘智能体工具升温");

    const detailRes = await exports.default.fetch("http://example.com/digest/2026-12-07");
    expect(detailRes.status).toBe(200);
    expect(await detailRes.text()).toContain("2026年12月7日 星期一");

    const emailPreviewRes = await exports.default.fetch("http://example.com/digest/2026-12-07/email");
    expect(emailPreviewRes.status).toBe(200);
    expect(await emailPreviewRes.text()).toContain("每日热点简报");

    const searchRes = await exports.default.fetch(
      "http://example.com/archive?q=" + encodeURIComponent("多模态")
    );
    expect(searchRes.status).toBe(200);
    expect(await searchRes.text()).toContain("2026-12-07");

    const apiRes = await exports.default.fetch("http://example.com/api/digests/2026-12-07");
    expect(apiRes.status).toBe(200);
    const apiData = (await apiRes.json()) as { digestDate: string; content: DigestContent };
    expect(apiData.digestDate).toBe("2026-12-07");
    expect(apiData.content.github).toHaveLength(1);

    const notFoundRes = await exports.default.fetch("http://example.com/digest/1999-01-01");
    expect(notFoundRes.status).toBe(404);
  });
});
