import { describe, expect, it } from "vitest";
import { parseGithubTrendingHtml } from "../src/collectors/github";
import { parseRssXml } from "../src/collectors/rss";
import type { RssFeedConfig } from "../src/config/sources";
import { deduplicateAndRankCandidates } from "../src/pipeline/dedup";
import { groundDraftWithCandidates } from "../src/pipeline/editorial";
import {
  extractJsonObjectString,
  extractWorkersAiText,
} from "../src/pipeline/llm";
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
    // 2026-12-07T00:05:00Z => 2026-12-07 08:05 CST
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
    expect(stripHtml("<p>Hello &amp; <strong>World</strong>!</p>")).toBe("Hello & World!");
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

  it("parses GitHub Trending HTML blocks safely", async () => {
    const sampleHtml = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/cloudflare/agents">cloudflare / agents</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 pr-4">Build and deploy AI Agents on Cloudflare Workers</p>
        <span itemprop="programmingLanguage">TypeScript</span>
        <a href="/cloudflare/agents/stargazers">12,345</a>
        <span>420 stars today</span>
      </article>
    `;

    const repos = await parseGithubTrendingHtml(sampleHtml);
    expect(repos).toHaveLength(1);
    expect(repos[0]?.title).toBe("cloudflare/agents");
    expect(repos[0]?.meta?.language).toBe("TypeScript");
    expect(repos[0]?.meta?.stars).toBe(12345);
    expect(repos[0]?.meta?.todayStars).toBe(420);
  });
});

describe("Deduplication, LLM Extraction, Grounding & Email Rendering", () => {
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

  it("deduplicates exact URL hashes, fuzzy duplicate titles, and previously seen items", () => {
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
            title: "OpenAI launches next generation reasoning model for developers today",
            urlHash: "ai-dup-title",
            score: 80,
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
    expect(res.stats.filteredByDuplicate).toBe(1);
    expect(res.stats.filteredByHistory).toBe(1);
  });

  it("extracts text from both Workers AI response formats and strips think/code fences", () => {
    expect(extractWorkersAiText({ response: '{"ok":true}' })).toBe('{"ok":true}');
    expect(
      extractWorkersAiText({
        choices: [{ message: { content: '<think>reasoning</think>\n```json\n{"a":1}\n```' } }],
      })
    ).toContain('{"a":1}');

    const json = extractJsonObjectString('<think>notes</think>\n```json\n{"headline":"测试"}\n```');
    expect(JSON.parse(json)).toEqual({ headline: "测试" });
  });

  it("grounds LLM output strictly to authentic candidate URLs and renders email HTML/text", () => {
    const ghItem = sampleRaw({
      id: "gh-1",
      category: "github",
      title: "acme/agent-kit",
      url: "https://github.com/acme/agent-kit",
      canonicalUrl: "https://github.com/acme/agent-kit",
      urlHash: "h-gh-1",
      source: "GitHub Trending",
      meta: { stars: 4500, todayStars: 310, language: "TypeScript" },
    });

    const grounded = groundDraftWithCandidates({
      digestDate: "2026-12-07",
      displayDate: "2026年12月7日 星期一",
      candidates: { github: [ghItem], ai: [], news: [] },
      draft: {
        headline: "开源 Agent 框架升温，端侧模型效率再突破",
        editorLead: "今天开源社区持续聚焦轻量级 Agent 编排与边缘运行能力，多个项目在 GitHub 快速攀升。",
        github: [
          {
            itemId: "gh-1",
            name: "acme/agent-kit",
            tagline: "轻量级 TypeScript Agent 编排工具",
            highlights: "支持零依赖状态机与流式工具调用，适合在边缘环境快速落地。",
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
        news: [],
        dailyTakeaway: "轻量化、低延迟与原生无服务器集成正成为开发者工具的新共识。",
      },
    });

    expect(grounded.content.github).toHaveLength(1);
    expect(grounded.content.github[0]?.url).toBe("https://github.com/acme/agent-kit");
    expect(grounded.content.github[0]?.stars).toBe(4500);

    const rendered = renderDigestEmail(grounded.content, {
      siteTitle: "每日热点简报",
      siteSubtitle: "GitHub · AI · 全球时事精选",
      siteUrl: "https://daily.example.com",
    });

    expect(rendered.subject).toContain("2026-12-07");
    expect(rendered.html).toContain("acme/agent-kit");
    expect(rendered.html).toContain("https://daily.example.com/digest/2026-12-07");
    expect(rendered.text).toContain("https://github.com/acme/agent-kit");
  });
});
