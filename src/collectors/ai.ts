import { AI_KEYWORDS_REGEX, RSS_FEEDS } from "../config/sources";
import type { CollectorResult, RawItem } from "../types";
import { sha256Hex } from "../utils/crypto";
import { fetchJsonBounded } from "../utils/http";
import { canonicalizeUrl, truncate } from "../utils/text";
import { collectRssFeed } from "./rss";

interface HfDailyPaperEntry {
  publishedAt?: string;
  title?: string;
  summary?: string;
  paper?: {
    id?: string;
    title?: string;
    summary?: string;
    upvotes?: number;
    publishedAt?: string;
    ai_summary?: string;
  };
}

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

async function collectHuggingFaceDailyPapers(): Promise<RawItem[]> {
  const data = await fetchJsonBounded<HfDailyPaperEntry[]>(
    "https://huggingface.co/api/daily_papers?limit=12"
  );

  const items: RawItem[] = [];
  for (const entry of data ?? []) {
    const paper = entry.paper;
    const id = paper?.id;
    const title = (paper?.title ?? entry.title ?? "").trim();
    if (!id || !title) continue;

    const url = `https://huggingface.co/papers/${id}`;
    const canonicalUrl = canonicalizeUrl(url);
    const urlHash = await sha256Hex(canonicalUrl);
    const upvotes = paper?.upvotes ?? 0;
    const rawSummary = (paper?.ai_summary ?? paper?.summary ?? entry.summary ?? "").trim();

    items.push({
      id: "",
      category: "ai",
      title: truncate(title, 200),
      url,
      canonicalUrl,
      urlHash,
      source: "Hugging Face Daily Papers",
      summary: truncate(
        rawSummary ? `[Upvotes: ${upvotes}] ${rawSummary}` : `Hugging Face 热门论文 (Upvotes: ${upvotes})`,
        460
      ),
      publishedAt: paper?.publishedAt ?? entry.publishedAt,
      score: 70 + Math.min(120, upvotes * 2),
      meta: { upvotes },
    });
  }

  return items;
}

async function collectHackerNewsAi(): Promise<RawItem[]> {
  const sinceUnix = Math.floor((Date.now() - 36 * 3_600_000) / 1000);
  const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>50,created_at_i>${sinceUnix}&hitsPerPage=45`;
  const data = await fetchJsonBounded<HnAlgoliaResponse>(url);

  const items: RawItem[] = [];
  for (const hit of data.hits ?? []) {
    const title = hit.title?.trim();
    if (!title || !AI_KEYWORDS_REGEX.test(title)) continue;

    const targetUrl = hit.url?.startsWith("http")
      ? hit.url
      : `https://news.ycombinator.com/item?id=${hit.objectID}`;
    const canonicalUrl = canonicalizeUrl(targetUrl);
    const urlHash = await sha256Hex(canonicalUrl);
    const points = hit.points ?? 0;
    const comments = hit.num_comments ?? 0;

    items.push({
      id: "",
      category: "ai",
      title: truncate(title, 200),
      url: targetUrl,
      canonicalUrl,
      urlHash,
      source: "Hacker News",
      summary: `Hacker News 热门讨论：${title} (Points: ${points}, Comments: ${comments})`,
      publishedAt: hit.created_at,
      score: 60 + Math.min(140, Math.round(points / 3)),
      meta: { points, comments },
    });
  }

  return items;
}

export async function collectAiHotspots(): Promise<CollectorResult> {
  const aiFeeds = RSS_FEEDS.filter((f) => f.enabled && f.category === "ai");

  const tasks: Array<{ name: string; run: () => Promise<RawItem[]> }> = [
    { name: "Hugging Face Daily Papers", run: () => collectHuggingFaceDailyPapers() },
    { name: "Hacker News (AI)", run: () => collectHackerNewsAi() },
    ...aiFeeds.map((feed) => ({
      name: feed.name,
      run: () => collectRssFeed(feed),
    })),
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const items: RawItem[] = [];
  const sourceStats: CollectorResult["sourceStats"] = [];

  settled.forEach((result, index) => {
    const name = tasks[index]?.name ?? "AI";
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
    category: "ai",
    items,
    sourceStats,
  };
}
