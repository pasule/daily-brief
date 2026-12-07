import { AI_KEYWORDS_REGEX, RSS_FEEDS } from "../config/sources";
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

async function collectHackerNewsMacro(): Promise<RawItem[]> {
  const sinceUnix = Math.floor((Date.now() - 36 * 3_600_000) / 1000);
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>160,created_at_i>${sinceUnix}&hitsPerPage=20`;
  const data = await fetchJsonBounded<HnAlgoliaResponse>(url);

  const items: RawItem[] = [];
  for (const hit of data.hits ?? []) {
    const title = hit.title?.trim();
    if (!title || AI_KEYWORDS_REGEX.test(title)) continue;
    // Skip pure GitHub repo links so they stay in the GitHub section
    if (hit.url?.includes("github.com/")) continue;

    const targetUrl = hit.url?.startsWith("http")
      ? hit.url
      : `https://news.ycombinator.com/item?id=${hit.objectID}`;
    const canonicalUrl = canonicalizeUrl(targetUrl);
    const urlHash = await sha256Hex(canonicalUrl);
    const points = hit.points ?? 0;
    const comments = hit.num_comments ?? 0;

    items.push({
      id: "",
      category: "news",
      title: truncate(title, 200),
      url: targetUrl,
      canonicalUrl,
      urlHash,
      source: "Hacker News 科技热议",
      summary: `全球科技社区热议：${title} (Points: ${points}, Comments: ${comments})`,
      publishedAt: hit.created_at,
      score: 55 + Math.min(110, Math.round(points / 5)),
      meta: { points, comments },
    });
  }

  return items;
}

export async function collectWorldNews(): Promise<CollectorResult> {
  const newsFeeds = RSS_FEEDS.filter((f) => f.enabled && f.category === "news");

  const tasks: Array<{ name: string; run: () => Promise<RawItem[]> }> = [
    ...newsFeeds.map((feed) => ({
      name: feed.name,
      run: () => collectRssFeed(feed),
    })),
    {
      name: "Hacker News 科技热议",
      run: () => collectHackerNewsMacro(),
    },
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const items: RawItem[] = [];
  const sourceStats: CollectorResult["sourceStats"] = [];

  settled.forEach((result, index) => {
    const name = tasks[index]?.name ?? "News";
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
    category: "news",
    items,
    sourceStats,
  };
}
