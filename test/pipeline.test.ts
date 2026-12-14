import { describe, expect, it } from "vitest";
import { parseGithubTrendingHtml } from "../src/collectors/github";
import { parseRssXml } from "../src/collectors/rss";
import type { RssFeedConfig } from "../src/config/sources";
import {
  JAVA_KNOWLEDGE_BANK,
  JAVA_KNOWLEDGE_DOMAINS,
} from "../src/data/java-knowledge";
import { LEETCODE_HOT_100 } from "../src/data/leetcode-hot100";
import { deduplicateAndRankCandidates } from "../src/pipeline/dedup";
import {
  computeStarGrowthRate,
  groundDraftWithCandidates,
} from "../src/pipeline/editorial";
import {
  extractJsonObjectString,
  extractWorkersAiText,
} from "../src/pipeline/llm";
import { buildDeterministicStudyModule } from "../src/pipeline/study";
import { renderDigestEmail } from "../src/templates/email";
import type { RawItem } from "../src/types";
import { timingSafeVerifyToken } from "../src/utils/crypto";
import { formatDisplayDateZh, getDigestDate } from "../src/utils/date";
import { canonicalizeUrl, stripHtml } from "../src/utils/text";

describe("Utilities", () => {
  it("canonicalizes URLs by stripping tracking params and fragments", () => {
    const cleaned = canonicalizeUrl(
      "https://Example.COM/posts/ai-agent/?utm_source=twitter&id=42&ref=hn#comments"
    );
    expect(cleaned).toBe("https://example.com/posts/ai-agent?id=42");
  });

  it("computes Beijing Time digest dates and Chinese display dates", () => {
    const date = getDigestDate(8, new Date("2026-12-07T00:05:00Z"));
    expect(date).toBe("2026-12-07");
    expect(formatDisplayDateZh(date)).toBe("2026年12月7日 星期一");
  });

  it("verifies tokens in constant time", async () => {
    expect(await timingSafeVerifyToken("secret-123", "secret-123")).toBe(true);
    expect(await timingSafeVerifyToken("secret-124", "secret-123")).toBe(false);
    expect(await timingSafeVerifyToken("short", "secret-123")).toBe(false);
    expect(await timingSafeVerifyToken("", "secret-123")).toBe(false);
  });

  it("strips HTML tags and entities cleanly", () => {
    expect(stripHtml("<p>Hello &amp; <strong>World</strong>!</p>")).toBe(
      "Hello & World!"
    );
  });

  it("computes deterministic daily star growth rate", () => {
    // 832 / (21720 - 832) * 100 = 3.98%
    expect(computeStarGrowthRate(21720, 832)).toBe(3.98);
    expect(computeStarGrowthRate(undefined, 100)).toBeUndefined();
    expect(computeStarGrowthRate(1000, 0)).toBeUndefined();
  });
});

describe("Collectors & Parsers", () => {
  it("parses RSS 2.0 and Atom feeds within max age", async () => {
    const now = new Date("2026-12-07T00:00:00Z");
    const feed: RssFeedConfig = {
      id: "test-ai",
      name: "Test AI Blog",
      url: "https://example.com/rss.xml",
      category: "ai",
      maxItems: 5,
      enabled: true,
    };

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <title>Test AI</title>
          <item>
            <title>New Open-Weight Model Released</title>
            <link>https://example.com/model?utm_source=rss</link>
            <description><![CDATA[<p>A fast <b>26B</b> model with 256k context.</p>]]></description>
            <pubDate>Sun, 06 Dec 2026 12:00:00 GMT</pubDate>
          </item>
          <item>
            <title>Very Old Post</title>
            <link>https://example.com/old</link>
            <description>Should be filtered out by age</description>
            <pubDate>Mon, 01 Jan 2024 00:00:00 GMT</pubDate>
          </item>
        </channel>
      </rss>`;

    const items = await parseRssXml(rssXml, feed, now);
    expect(items).toHaveLength(1);
    expect(items[0]?.title).toBe("New Open-Weight Model Released");
    expect(items[0]?.canonicalUrl).toBe("https://example.com/model");
    expect(items[0]?.summary).toContain("26B");
  });

  it("parses GitHub Trending HTML blocks including stars, forks, and today stars", async () => {
    const sampleHtml = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/cloudflare/agents">cloudflare / agents</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 pr-4">Build and deploy AI Agents on Cloudflare Workers</p>
        <span itemprop="programmingLanguage">TypeScript</span>
        <a href="/cloudflare/agents/stargazers">12,345</a>
        <a href="/cloudflare/agents/forks">1,024</a>
        <span>420 stars today</span>
      </article>
    `;

    const repos = await parseGithubTrendingHtml(sampleHtml);
    expect(repos).toHaveLength(1);
    expect(repos[0]?.title).toBe("cloudflare/agents");
    expect(repos[0]?.meta?.language).toBe("TypeScript");
    expect(repos[0]?.meta?.stars).toBe(12345);
    expect(repos[0]?.meta?.forks).toBe(1024);
    expect(repos[0]?.meta?.todayStars).toBe(420);
  });
});

describe("Deduplication, LLM Extraction, Grounding & React Email Rendering", () => {
  const sampleRaw = (overrides: Partial<RawItem>): RawItem => ({
    id: "",
    category: "ai",
    title: "Default Title",
    url: "https://example.com/a",
    canonicalUrl: "https://example.com/a",
    urlHash: "hash-a",
    source: "OpenAI News",
    summary: "Summary text",
    publishedAt: "2026-12-06T20:00:00Z",
    score: 100,
    ...overrides,
  });

  it("deduplicates exact URL hashes, fuzzy duplicate titles, and previously seen items across 4 categories", () => {
    const res = deduplicateAndRankCandidates(
      {
        github: [
          sampleRaw({
            category: "github",
            title: "owner/repo-one",
            url: "https://github.com/owner/repo-one",
            canonicalUrl: "https://github.com/owner/repo-one",
            urlHash: "gh-seen",
          }),
          sampleRaw({
            category: "github",
            title: "owner/repo-two",
            url: "https://github.com/owner/repo-two",
            canonicalUrl: "https://github.com/owner/repo-two",
            urlHash: "gh-fresh-1",
          }),
          sampleRaw({
            category: "github",
            title: "owner/repo-three",
            url: "https://github.com/owner/repo-three",
            canonicalUrl: "https://github.com/owner/repo-three",
            urlHash: "gh-fresh-2",
          }),
          sampleRaw({
            category: "github",
            title: "owner/repo-four",
            url: "https://github.com/owner/repo-four",
            canonicalUrl: "https://github.com/owner/repo-four",
            urlHash: "gh-fresh-3",
          }),
        ],
        ai: [
          sampleRaw({
            category: "ai",
            title: "OpenAI launches next generation reasoning model for developers",
            urlHash: "ai-1",
            score: 120,
          }),
          sampleRaw({
            category: "ai",
            title:
              "OpenAI launches next generation reasoning model for developers today",
            urlHash: "ai-dup-title",
            score: 80,
          }),
        ],
        tech: [
          sampleRaw({
            category: "tech",
            title: "Spring Boot 4.0 Virtual Threads Guide",
            url: "https://spring.io/blog/virtual-threads",
            canonicalUrl: "https://spring.io/blog/virtual-threads",
            urlHash: "tc-1",
            source: "Spring Blog",
          }),
        ],
        news: [],
      },
      new Set(["gh-seen"]),
      new Date("2026-12-07T00:00:00Z")
    );

    expect(res.github.map((i) => i.urlHash)).not.toContain("gh-seen");
    expect(res.github[0]?.id).toBe("gh-1");
    expect(res.ai).toHaveLength(1);
    expect(res.tech).toHaveLength(1);
    expect(res.tech[0]?.id).toBe("tc-1");
    expect(res.stats.filteredByDuplicate).toBe(1);
    expect(res.stats.filteredByHistory).toBe(1);
  });

  it("extracts text from both Workers AI response formats and strips think/code fences", () => {
    expect(extractWorkersAiText({ response: '{"ok":true}' })).toBe('{"ok":true}');
    expect(
      extractWorkersAiText({
        choices: [
          {
            message: {
              content: '<think>reasoning</think>\n```json\n{"a":1}\n```',
            },
          },
        ],
      })
    ).toContain('{"a":1}');

    const json = extractJsonObjectString(
      '<think>notes</think>\n```json\n{"headline":"测试"}\n```'
    );
    expect(JSON.parse(json)).toEqual({ headline: "测试" });
  });

  it("grounds structured LLM output across all sections and renders React Email HTML/text with charts", async () => {
    const ghItem = sampleRaw({
      id: "gh-1",
      category: "github",
      title: "acme/agent-kit",
      url: "https://github.com/acme/agent-kit",
      canonicalUrl: "https://github.com/acme/agent-kit",
      urlHash: "h-gh-1",
      source: "GitHub Trending",
      meta: {
        stars: 4500,
        todayStars: 310,
        forks: 420,
        language: "TypeScript",
        license: "MIT",
      },
    });

    const techItem = sampleRaw({
      id: "tc-1",
      category: "tech",
      title: "Spring Boot Virtual Threads",
      url: "https://spring.io/blog/vt",
      canonicalUrl: "https://spring.io/blog/vt",
      urlHash: "h-tc-1",
      source: "Spring Blog",
    });

    const grounded = groundDraftWithCandidates({
      digestDate: "2026-12-07",
      displayDate: "2026年12月7日 星期一",
      issueNumber: 12,
      candidates: { github: [ghItem], ai: [], tech: [techItem], news: [] },
      draft: {
        headline: "开源 Agent 框架升温，Java 虚拟线程实践更新",
        editorLead:
          "今天开源社区持续聚焦轻量级 Agent 编排与边缘运行能力，同时后端生态继续深化虚拟线程调优。",
        topHighlights: [
          {
            title: "acme/agent-kit 热度上升",
            category: "开源趋势",
            summary: "零依赖边缘 Agent 状态机受关注。",
            anchorId: "sec-github",
          },
        ],
        github: [
          {
            itemId: "gh-1",
            name: "acme/agent-kit",
            tagline: "轻量级 TypeScript Agent 编排工具",
            highlights: "支持零依赖状态机与流式工具调用，适合在边缘环境快速落地。",
            coreFeatures: ["状态机编排", "流式工具调用", "边缘零冷启动"],
            useCases: "轻量自动化任务与边缘 AI 客服。",
            devPerspective: "无第三方重型依赖，便于集成到 Workers。",
            whyTrending: "受到关注边缘部署的开发者社区持续讨论。",
            tags: ["TypeScript", "Agent"],
          },
          {
            itemId: "gh-hallucinated-999",
            name: "fake/repo",
            tagline: "不存在的项目",
            highlights: "应被自动过滤掉",
            tags: [],
          },
        ],
        ai: [],
        tech: [
          {
            itemId: "tc-1",
            title: "Spring Boot 虚拟线程生产调优指南发布",
            subCategory: "后端与 Java",
            summary: "官方整理虚拟线程与连接池配合的典型内存与并发优化实践。",
            impact: "帮助高并发 Java 微服务减少线程切换与内存占用。",
            devFocus: "升级前注意排查 synchronized 阻塞点。",
            tags: ["Java", "Spring Boot"],
          },
        ],
        news: [],
        deepDive: {
          title: "边缘原生智能体架构演进观察",
          category: "开源生态",
          sourceItemId: "gh-1",
          summary: "从轻量状态机到持久化工作流，边缘计算正在重塑自动化任务部署方式。",
          timeline: [
            { date: "早期阶段", event: "以脚本轮询与单机容器为主。" },
            { date: "今日信号", event: "acme/agent-kit 等无服务器编排框架热度上升。" },
          ],
          keyAngles: [
            { angle: "架构维度", detail: "确定性流程与大模型推理彻底解耦。" },
          ],
          takeaway: "轻量化、低延迟与可观测将成为下一代自动化工具的标配。",
        },
        dailyTakeaway:
          "轻量化、低延迟与原生无服务器集成正成为开发者工具的新共识。",
      },
    });

    expect(grounded.content.issueNumber).toBe(12);
    expect(grounded.content.readTimeMinutes).toBeGreaterThanOrEqual(2);
    expect(grounded.content.github).toHaveLength(1);
    expect(grounded.content.github[0]?.url).toBe("https://github.com/acme/agent-kit");
    expect(grounded.content.github[0]?.releaseUrl).toBe(
      "https://github.com/acme/agent-kit/releases"
    );
    expect(grounded.content.github[0]?.growthRate).toBe(7.4);
    expect(grounded.content.github[0]?.license).toBe("MIT");
    expect(grounded.content.tech).toHaveLength(1);
    expect(grounded.content.deepDive?.sourceUrl).toBe(
      "https://github.com/acme/agent-kit"
    );

    const rendered = await renderDigestEmail(grounded.content, {
      siteTitle: "每日热点简报",
      siteSubtitle: "GitHub · AI · 技术资讯 · 全球时事精选",
      siteUrl: "https://daily.example.com",
      repoTrends: [
        {
          repoName: "acme/agent-kit",
          language: "TypeScript",
          url: "https://github.com/acme/agent-kit",
          points: [
            { date: "2026-12-06", stars: 4190, todayStars: 220 },
            { date: "2026-12-07", stars: 4500, todayStars: 310 },
          ],
        },
      ],
    });

    expect(rendered.subject).toContain("2026-12-07");
    expect(rendered.html).toContain("NO. 012");
    expect(rendered.html).toContain("acme/agent-kit");
    expect(rendered.html).toContain("GitHub 热门项目今日增长排行");
    expect(rendered.html).toContain("热门项目近 7 日 Star 增长趋势");
    expect(rendered.html).toContain("Spring Boot 虚拟线程生产调优指南发布");
    expect(rendered.html).toContain("今日深度解读");
    expect(rendered.html).toContain("力扣 Hot 100（每日 2 题）与 Java 后端核心知识");
    expect(rendered.html).toContain("https://daily.example.com/digest/2026-12-07");
    expect(rendered.text).toContain("https://github.com/acme/agent-kit");
    expect(rendered.text).toContain("【04. 技术资讯与工程生态】");
    expect(rendered.text).toContain("【06. 今日深度解读】");
    expect(rendered.text).toContain("【07. 力扣 Hot 100（每日 2 题）与 Java 后端知识点");
  });

  it("curates all 100 unique LeetCode Hot 100 problems and all 10 Java domains with deterministic daily rotation", () => {
    expect(LEETCODE_HOT_100).toHaveLength(100);
    const uniqueNums = new Set(LEETCODE_HOT_100.map((p) => p.number));
    const uniqueSlugs = new Set(LEETCODE_HOT_100.map((p) => p.slug));
    expect(uniqueNums.size).toBe(100);
    expect(uniqueSlugs.size).toBe(100);

    const requiredDomains = [
      "Spring Boot",
      "Redis",
      "Jenkins",
      "MySQL",
      "数据库索引",
      "MQ",
      "Docker",
      "Java 基础",
      "计算机网络",
      "操作系统",
    ];
    expect([...JAVA_KNOWLEDGE_DOMAINS]).toEqual(requiredDomains);
    for (const domain of requiredDomains) {
      expect(
        JAVA_KNOWLEDGE_BANK.filter((c) => c.domain === domain).length
      ).toBeGreaterThanOrEqual(4);
    }

    const day0 = buildDeterministicStudyModule("2026-12-07");
    const day1 = buildDeterministicStudyModule("2026-12-08");
    expect(day0.leetcode).toHaveLength(2);
    expect(day1.leetcode).toHaveLength(2);
    expect(day0.leetcode[0]?.number).not.toBe(day1.leetcode[0]?.number);
    expect(day0.leetcode[0]?.url).toMatch(/^https:\/\/leetcode\.cn\/problems\//);
    expect(day0.javaTopics).toHaveLength(3);
    expect(new Set(day0.javaTopics.map((j) => j.domain)).size).toBe(3);
  });
});
