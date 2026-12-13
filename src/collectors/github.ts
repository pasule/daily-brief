import type { CollectorResult, RawItem } from "../types";
import { sha256Hex } from "../utils/crypto";
import { daysAgoIso } from "../utils/date";
import { fetchJsonBounded, fetchTextBounded } from "../utils/http";
import { canonicalizeUrl, stripHtml, truncate } from "../utils/text";

interface GitHubSearchRepo {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count?: number;
  language: string | null;
  license?: { spdx_id?: string | null; name?: string | null } | null;
  topics?: string[];
  created_at?: string;
  pushed_at?: string;
}

interface GitHubSearchResponse {
  items?: GitHubSearchRepo[];
}

function buildGithubHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

function normalizeLicense(spdx?: string | null, name?: string | null): string | undefined {
  const candidate = spdx?.trim() || name?.trim();
  if (!candidate || candidate === "NOASSERTION") return undefined;
  return candidate;
}

async function fetchGithubSearch(
  query: string,
  sort: "stars" | "updated",
  perPage: number,
  sourceLabel: string,
  token?: string
): Promise<RawItem[]> {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=${sort}&order=desc&per_page=${perPage}`;
  const data = await fetchJsonBounded<GitHubSearchResponse>(url, {
    headers: buildGithubHeaders(token),
  });

  const repos = data.items ?? [];
  const results: RawItem[] = [];

  for (const repo of repos) {
    const canonicalUrl = canonicalizeUrl(repo.html_url);
    const urlHash = await sha256Hex(canonicalUrl);
    const desc = repo.description?.trim() || "暂无项目简介";
    const topics = (repo.topics ?? []).slice(0, 6);
    const license = normalizeLicense(repo.license?.spdx_id, repo.license?.name);
    const metaLine = [
      repo.language ? `语言: ${repo.language}` : null,
      `Stars: ${repo.stargazers_count.toLocaleString("en-US")}`,
      repo.forks_count !== undefined
        ? `Forks: ${repo.forks_count.toLocaleString("en-US")}`
        : null,
      license ? `License: ${license}` : null,
      topics.length > 0 ? `标签: ${topics.join(", ")}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    results.push({
      id: "",
      category: "github",
      title: repo.full_name,
      url: repo.html_url,
      canonicalUrl,
      urlHash,
      source: sourceLabel,
      summary: truncate(`${desc} (${metaLine})`, 480),
      publishedAt: repo.pushed_at ?? repo.created_at,
      score: Math.min(200, Math.round(Math.log10(Math.max(10, repo.stargazers_count)) * 45)),
      meta: {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language ?? undefined,
        license,
        pushedAt: repo.pushed_at,
        topics,
      },
    });
  }

  return results;
}

/**
 * Lightweight parser for https://github.com/trending?since=daily HTML.
 * Resilient to layout changes: if markup changes, GitHub Search API sources still populate the digest.
 */
export async function parseGithubTrendingHtml(html: string): Promise<RawItem[]> {
  const articleRegex = /<article[^>]*class="[^"]*Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
  const items: RawItem[] = [];
  let match: RegExpExecArray | null;

  while ((match = articleRegex.exec(html)) !== null && items.length < 15) {
    const block = match[1] ?? "";
    const repoMatch = /<h2[^>]*>[\s\S]*?href="\/([^"\s?#]+\/[^"\s?#]+)"/i.exec(block);
    if (!repoMatch?.[1]) continue;

    const fullName = repoMatch[1].trim();
    const url = `https://github.com/${fullName}`;
    const canonicalUrl = canonicalizeUrl(url);
    const urlHash = await sha256Hex(canonicalUrl);

    const descMatch = /<p[^>]*class="[^"]*col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/i.exec(block);
    const description = descMatch?.[1] ? stripHtml(descMatch[1]) : "暂无项目简介";

    const langMatch = /itemprop="programmingLanguage"[^>]*>([\s\S]*?)<\/span>/i.exec(block);
    const language = langMatch?.[1] ? stripHtml(langMatch[1]) : undefined;

    const totalStarsMatch = /href="\/[^"]+\/stargazers"[^>]*>[\s\S]*?([\d,]+)\s*<\/a>/i.exec(block);
    const stars = totalStarsMatch?.[1]
      ? Number.parseInt(totalStarsMatch[1].replace(/,/g, ""), 10)
      : undefined;

    const forksMatch = /href="\/[^"]+\/forks"[^>]*>[\s\S]*?([\d,]+)\s*<\/a>/i.exec(block);
    const forks = forksMatch?.[1]
      ? Number.parseInt(forksMatch[1].replace(/,/g, ""), 10)
      : undefined;

    const todayStarsMatch = /([\d,]+)\s+stars\s+today/i.exec(block);
    const todayStars = todayStarsMatch?.[1]
      ? Number.parseInt(todayStarsMatch[1].replace(/,/g, ""), 10)
      : undefined;

    const metaParts = [
      language ? `语言: ${language}` : null,
      stars !== undefined ? `总 Stars: ${stars.toLocaleString("en-US")}` : null,
      todayStars !== undefined ? `今日新增: +${todayStars.toLocaleString("en-US")}` : null,
      forks !== undefined ? `Forks: ${forks.toLocaleString("en-US")}` : null,
    ].filter(Boolean);

    items.push({
      id: "",
      category: "github",
      title: fullName,
      url,
      canonicalUrl,
      urlHash,
      source: "GitHub Trending",
      summary: truncate(
        metaParts.length > 0 ? `${description} (${metaParts.join(" | ")})` : description,
        480
      ),
      publishedAt: new Date().toISOString(),
      score: 120 + Math.min(120, Math.round((todayStars ?? 50) / 5)),
      meta: {
        stars,
        todayStars,
        forks,
        language,
      },
    });
  }

  return items;
}

async function fetchGithubTrending(): Promise<RawItem[]> {
  const { text } = await fetchTextBounded("https://github.com/trending?since=daily", {
    headers: { Accept: "text/html" },
    maxBytes: 600_000,
  });
  return parseGithubTrendingHtml(text);
}

/**
 * Best-effort enrichment for top GitHub Trending repos to populate license, pushedAt, forks, and topics
 * via GitHub REST API (skips gracefully if unauthenticated rate limit is hit).
 */
async function enrichTopTrendingRepos(items: RawItem[], token?: string): Promise<void> {
  const targets = items
    .filter((item) => item.source === "GitHub Trending" && (!item.meta?.license || !item.meta?.pushedAt))
    .slice(0, token ? 8 : 5);

  if (targets.length === 0) return;

  await Promise.allSettled(
    targets.map(async (item) => {
      const data = await fetchJsonBounded<GitHubSearchRepo>(
        `https://api.github.com/repos/${item.title}`,
        {
          headers: buildGithubHeaders(token),
          timeoutMs: 6_000,
          maxBytes: 128_000,
        }
      );
      const license = normalizeLicense(data.license?.spdx_id, data.license?.name);
      item.meta = {
        ...item.meta,
        stars: data.stargazers_count ?? item.meta?.stars,
        forks: data.forks_count ?? item.meta?.forks,
        language: data.language ?? item.meta?.language,
        license: license ?? item.meta?.license,
        pushedAt: data.pushed_at ?? item.meta?.pushedAt,
        topics: data.topics?.slice(0, 6) ?? item.meta?.topics,
      };
      if (data.pushed_at) {
        item.publishedAt = data.pushed_at;
      }
    })
  );
}

export async function collectGithubHotspots(githubToken?: string): Promise<CollectorResult> {
  const sevenDaysAgo = daysAgoIso(7);
  const twoDaysAgo = daysAgoIso(2);

  const tasks: Array<{ name: string; run: () => Promise<RawItem[]> }> = [
    {
      name: "GitHub Trending",
      run: () => fetchGithubTrending(),
    },
    {
      name: "GitHub Search (7日新星)",
      run: () =>
        fetchGithubSearch(
          `created:>=${sevenDaysAgo} stars:>=80`,
          "stars",
          12,
          "GitHub 7日新星",
          githubToken
        ),
    },
    {
      name: "GitHub Search (活跃 AI/Dev 项目)",
      run: () =>
        fetchGithubSearch(
          `topic:ai pushed:>=${twoDaysAgo} stars:>=500`,
          "updated",
          10,
          "GitHub AI 活跃榜",
          githubToken
        ),
    },
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));
  const byHash = new Map<string, RawItem>();
  const sourceStats: CollectorResult["sourceStats"] = [];

  settled.forEach((result, index) => {
    const taskName = tasks[index]?.name ?? "GitHub";
    if (result.status === "fulfilled") {
      sourceStats.push({ source: taskName, ok: true, count: result.value.length });
      for (const item of result.value) {
        const existing = byHash.get(item.urlHash);
        if (!existing || (item.score ?? 0) > (existing.score ?? 0)) {
          byHash.set(item.urlHash, {
            ...item,
            meta: {
              ...existing?.meta,
              ...item.meta,
            },
          });
        } else {
          existing.meta = {
            ...item.meta,
            ...existing.meta,
          };
        }
      }
    } else {
      const error =
        result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.error(JSON.stringify({ message: "collector_failed", source: taskName, error }));
      sourceStats.push({ source: taskName, ok: false, count: 0, error });
    }
  });

  const merged = [...byHash.values()];
  await enrichTopTrendingRepos(merged, githubToken);

  return {
    category: "github",
    items: merged,
    sourceStats,
  };
}
