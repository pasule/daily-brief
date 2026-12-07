import { RSS_FEEDS } from "../config/sources";
import type { CollectorResult, RawItem } from "../types";
import { collectRssFeed } from "./rss";

export async function collectWorldNews(): Promise<CollectorResult> {
  const newsFeeds = RSS_FEEDS.filter((f) => f.enabled && f.category === "news");

  const tasks: Array<{ name: string; run: () => Promise<RawItem[]> }> = newsFeeds.map(
    (feed) => ({
      name: feed.name,
      run: () => collectRssFeed(feed),
    })
  );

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
