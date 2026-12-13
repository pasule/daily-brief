import { COLLECTOR_LIMITS } from "../config/sources";
import type { Category, RawItem } from "../types";
import { jaccardSimilarity, normalizeTitleTokens } from "../utils/text";

export interface DeduplicatedCandidates {
  github: RawItem[];
  ai: RawItem[];
  tech: RawItem[];
  news: RawItem[];
  stats: {
    rawTotal: number;
    filteredByHistory: number;
    filteredByDuplicate: number;
    selectedTotal: number;
  };
}

const PREFIX_BY_CATEGORY: Record<Category, string> = {
  github: "gh",
  ai: "ai",
  tech: "tc",
  news: "nw",
};

const ALL_CATEGORIES: readonly Category[] = ["github", "ai", "tech", "news"];

function computeRankingScore(item: RawItem, nowMs: number): number {
  let score = item.score ?? 50;

  // Mild recency boost (items within 24h get up to +30)
  if (item.publishedAt) {
    const ts = Date.parse(item.publishedAt);
    if (!Number.isNaN(ts)) {
      const ageHours = Math.max(0, (nowMs - ts) / 3_600_000);
      const recencyBonus = Math.max(0, 30 - ageHours * 0.5);
      score += recencyBonus;
    }
  }

  return score;
}

/**
 * Deduplicates items across sources (exact canonical URL hash + fuzzy title Jaccard),
 * filters out items already sent within the configured lookback window, ranks candidates,
 * and assigns short deterministic IDs (gh-1, ai-1, tc-1, nw-1) for LLM grounding.
 */
export function deduplicateAndRankCandidates(
  byCategory: {
    github: RawItem[];
    ai: RawItem[];
    tech?: RawItem[];
    news: RawItem[];
  },
  seenHashes: Set<string>,
  now = new Date()
): DeduplicatedCandidates {
  const nowMs = now.getTime();
  const globalHashes = new Set<string>();
  const globalTitleTokens: Set<string>[] = [];

  let rawTotal = 0;
  let filteredByHistory = 0;
  let filteredByDuplicate = 0;

  const result: Record<Category, RawItem[]> = {
    github: [],
    ai: [],
    tech: [],
    news: [],
  };

  for (const category of ALL_CATEGORIES) {
    const rawItems = byCategory[category] ?? [];
    rawTotal += rawItems.length;

    // Sort highest-signal items first so duplicate removal keeps the richest source
    const sorted = [...rawItems].sort(
      (a, b) => computeRankingScore(b, nowMs) - computeRankingScore(a, nowMs)
    );

    const uniqueFresh: RawItem[] = [];
    const fallbackRepeated: RawItem[] = [];

    for (const item of sorted) {
      if (globalHashes.has(item.urlHash)) {
        filteredByDuplicate++;
        continue;
      }

      const tokens = normalizeTitleTokens(item.title);
      const isNearDuplicate =
        tokens.size >= 3 &&
        globalTitleTokens.some((existing) => jaccardSimilarity(tokens, existing) >= 0.62);

      if (isNearDuplicate) {
        filteredByDuplicate++;
        continue;
      }

      globalHashes.add(item.urlHash);
      if (tokens.size >= 3) {
        globalTitleTokens.push(tokens);
      }

      if (seenHashes.has(item.urlHash)) {
        filteredByHistory++;
        fallbackRepeated.push(item);
        continue;
      }

      uniqueFresh.push(item);
    }

    const cap = COLLECTOR_LIMITS.maxCandidatesPerCategory[category];
    // If a category has very few brand-new items (e.g. quiet weekend), top up gently from fallback
    const selected =
      uniqueFresh.length >= 3
        ? uniqueFresh.slice(0, cap)
        : [...uniqueFresh, ...fallbackRepeated].slice(
            0,
            Math.min(cap, Math.max(5, uniqueFresh.length))
          );

    const prefix = PREFIX_BY_CATEGORY[category];
    result[category] = selected.map((item, idx) => ({
      ...item,
      id: `${prefix}-${idx + 1}`,
    }));
  }

  return {
    ...result,
    stats: {
      rawTotal,
      filteredByHistory,
      filteredByDuplicate,
      selectedTotal:
        result.github.length +
        result.ai.length +
        result.tech.length +
        result.news.length,
    },
  };
}
