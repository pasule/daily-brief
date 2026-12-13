import { AI_KEYWORDS_REGEX, RSS_FEEDS, TECH_KEYWORDS_REGEX } from "../config/sources";
import type { CollectorResult, RawItem } from "../types";
import { sha256Hex } from "../utils/crypto";
import { fetchJsonBounded } from "../utils/http";
import { canonicalizeUrl, truncate } from "../utils/text";
import { collectRssFeed } from "./rss";

interface HnAlgoliaResponse {
  hits?: Array<{
    objectID: string;
    title?: string;
    url?: string;
    points?: number;
    num_comments?: number;
    created_at?: string;
  }>;
}

async function collectHackerNewsEngineering(): Promise<RawItem[]> {
  const sinceUnix = Math.floor((Date.now() - 36 * 3_600_000) / 1000);
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>60,created_at_i>${sinceUnix}&hitsPerPage=45`;
  const data = await fetchJsonBounded<HnAlgoliaResponse>(url);

  const items: RawItem[] = [];
  for (const hit of data.hits ?? []) {
    const title = hit.title?.trim();
    if (!title) continue;
    // Focus on software engineering, backend, cloud, DB, frontend & dev tooling; avoid duplicating pure AI stories
    if (!TECH_KEYWORDS_REGEX.test(title) || AI_KEYWORDS_REGEX.test(title)) continue;

    const targetUrl = hit.url?.startsWith("http")
      ? hit.url
      : `https://news.ycombinator.com/item?id=${hit.objectID}`;
    const canonicalUrl = canonicalizeUrl(targetUrl);
    const urlHash = await sha256Hex(canonicalUrl);
    const points = hit.points ?? 0;
    const comments = hit.num_comments ?? 0;

    items.push({
      id: "",
      category: "tech",
      title: truncate(title, 200),
      url: targetUrl,
      canonicalUrl,
      urlHash,
      source: "Hacker News (Dev)",
      summary: `开发者社区热议：${title} (Points: ${points}, Comments: ${comments})`,
      publishedAt: hit.created_at,
      score: 58 + Math.min(130, Math.round(points / 3)),
      meta: { points, comments },
    });
  }

  return items;
}

export async function collectTechNews(): Promise<CollectorResult> {
  const techFeeds = RSS_FEEDS.filter((f) => f.enabled && f.category === "tech");

  const tasks: Array<{ name: string; run: () => Promise<RawItem[]> }> = [
    { name: "Hacker News (Dev)", run: () => collectHackerNewsEngineering() },
    ...techFeeds.map((feed) => ({
      name: feed.name,
      run: () => collectRssFeed(feed),
    })),
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const items: RawItem[] = [];
  const sourceStats: CollectorResult["sourceStats"] = [];

  settled.forEach((result, index) => {
    const name = tasks[index]?.name ?? "Tech";
    if (result.status === "fulfilled") {
      sourceStats.push({ source: name, ok: true, count: result.value.length });
      items.push(...result.value);
    } else {
      const error =
        result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.error(JSON.stringify({ message: "collector_failed", source: name, error }));
      sourceStats.push({ source: name, ok: false, count: 0, error });
    }
  });

  return {
    category: "tech",
    items,
    sourceStats,
  };
}
