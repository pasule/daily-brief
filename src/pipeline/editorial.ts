import { COLLECTOR_LIMITS } from "../config/sources";
import { buildEditorialMessages } from "../prompts/daily-brief";
import {
  type AppEnv,
  type DigestContent,
  type LlmDigestDraft,
  LlmDigestDraftSchema,
  type RawItem,
  type TopHighlight,
  type VerifiedAiItem,
  type VerifiedDeepDive,
  type VerifiedGithubItem,
  type VerifiedTechItem,
  type VerifiedWorldNewsItem,
} from "../types";
import { formatDisplayDateZh } from "../utils/date";
import { truncate } from "../utils/text";
import { extractJsonObjectString, generateEditorialCompletion } from "./llm";
import { buildDeterministicStudyModule } from "./study";

export interface EditorialGenerationResult {
  content: DigestContent;
  selectedRawItems: RawItem[];
  llmProvider: string;
  llmModel: string;
}

export function computeStarGrowthRate(
  stars?: number,
  todayStars?: number
): number | undefined {
  if (
    stars === undefined ||
    todayStars === undefined ||
    stars <= 0 ||
    todayStars <= 0
  ) {
    return undefined;
  }
  const previousStars = Math.max(1, stars - todayStars);
  const pct = (todayStars / previousStars) * 100;
  return Math.round(pct * 100) / 100;
}

export function estimateReadTimeMinutes(content: {
  headline: string;
  editorLead: string;
  github: VerifiedGithubItem[];
  ai: VerifiedAiItem[];
  tech?: VerifiedTechItem[];
  news: VerifiedWorldNewsItem[];
  deepDive?: VerifiedDeepDive;
  dailyTakeaway: string;
}): number {
  const chunks: string[] = [
    content.headline,
    content.editorLead,
    content.dailyTakeaway,
  ];
  for (const g of content.github) {
    chunks.push(
      g.name,
      g.tagline,
      g.highlights,
      g.useCases ?? "",
      g.devPerspective ?? "",
      g.whyTrending ?? "",
      ...(g.coreFeatures ?? [])
    );
  }
  for (const a of content.ai) {
    chunks.push(a.title, a.summary, a.improvements ?? "", a.impact, a.devFocus ?? "");
  }
  for (const t of content.tech ?? []) {
    chunks.push(t.title, t.summary, t.impact, t.devFocus ?? "");
  }
  for (const n of content.news) {
    chunks.push(
      n.title,
      n.summary,
      n.background ?? "",
      n.perspectives ?? "",
      n.impact,
      n.followUp ?? ""
    );
  }
  if (content.deepDive) {
    chunks.push(
      content.deepDive.title,
      content.deepDive.summary,
      content.deepDive.takeaway,
      ...content.deepDive.timeline.map((e) => `${e.date} ${e.event}`),
      ...content.deepDive.keyAngles.map((k) => `${k.angle} ${k.detail}`)
    );
  }
  const totalChars = chunks.join("").replace(/\s+/g, "").length;
  return Math.max(2, Math.min(20, Math.round(totalChars / 360)));
}

function buildReleaseUrl(repoUrl: string): string | undefined {
  if (/^https:\/\/github\.com\/[^/]+\/[^/]+$/i.test(repoUrl)) {
    return `${repoUrl}/releases`;
  }
  return undefined;
}

function buildDefaultTopHighlights(params: {
  github: VerifiedGithubItem[];
  ai: VerifiedAiItem[];
  tech: VerifiedTechItem[];
  news: VerifiedWorldNewsItem[];
}): TopHighlight[] {
  const highlights: TopHighlight[] = [];
  if (params.github[0]) {
    highlights.push({
      title: params.github[0].name,
      category: "开源热点",
      summary: truncate(params.github[0].tagline, 46),
      anchorId: "sec-github",
    });
  }
  if (params.ai[0]) {
    highlights.push({
      title: truncate(params.ai[0].title, 26),
      category: "AI 前沿",
      summary: truncate(params.ai[0].impact || params.ai[0].summary, 46),
      anchorId: "sec-ai",
    });
  }
  if (params.news[0]) {
    highlights.push({
      title: truncate(params.news[0].title, 26),
      category: "全球时事",
      summary: truncate(params.news[0].impact || params.news[0].summary, 46),
      anchorId: "sec-news",
    });
  } else if (params.tech[0]) {
    highlights.push({
      title: truncate(params.tech[0].title, 26),
      category: "技术资讯",
      summary: truncate(params.tech[0].impact || params.tech[0].summary, 46),
      anchorId: "sec-tech",
    });
  }
  return highlights.slice(0, 3);
}

/**
 * Grounds every LLM-selected item back to authentic collected RawItem URLs and metadata.
 * Prevents hallucinated links or invented star counts from ever entering the digest.
 */
export function groundDraftWithCandidates(params: {
  draft: LlmDigestDraft;
  digestDate: string;
  displayDate: string;
  issueNumber?: number;
  candidates: {
    github: RawItem[];
    ai: RawItem[];
    tech?: RawItem[];
    news: RawItem[];
  };
  now?: Date;
}): { content: DigestContent; selectedRawItems: RawItem[] } {
  const techCandidates = params.candidates.tech ?? [];
  const allCandidates = [
    ...params.candidates.github,
    ...params.candidates.ai,
    ...techCandidates,
    ...params.candidates.news,
  ];
  const byId = new Map<string, RawItem>(allCandidates.map((item) => [item.id, item]));
  const usedIds = new Set<string>();
  const selectedRawItems: RawItem[] = [];

  const verifiedGithub: VerifiedGithubItem[] = [];
  for (const item of params.draft.github) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    const stars = raw.meta?.stars;
    const todayStars = raw.meta?.todayStars;
    verifiedGithub.push({
      itemId: raw.id,
      name: item.name || raw.title,
      tagline: item.tagline,
      highlights: item.highlights,
      coreFeatures: item.coreFeatures?.length ? item.coreFeatures : undefined,
      useCases: item.useCases,
      devPerspective: item.devPerspective,
      whyTrending: item.whyTrending,
      tags: item.tags.slice(0, 4),
      url: raw.url,
      releaseUrl: buildReleaseUrl(raw.url),
      source: raw.source,
      stars,
      todayStars,
      growthRate: computeStarGrowthRate(stars, todayStars),
      forks: raw.meta?.forks,
      language: raw.meta?.language,
      license: raw.meta?.license,
      pushedAt: raw.meta?.pushedAt ?? raw.publishedAt,
    });
  }

  const verifiedAi: VerifiedAiItem[] = [];
  for (const item of params.draft.ai) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    verifiedAi.push({
      itemId: raw.id,
      title: item.title,
      subCategory: item.subCategory,
      summary: item.summary,
      keyMetrics: item.keyMetrics?.length ? item.keyMetrics.slice(0, 6) : undefined,
      improvements: item.improvements,
      impact: item.impact,
      devFocus: item.devFocus,
      tags: item.tags.slice(0, 4),
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    });
  }

  const verifiedTech: VerifiedTechItem[] = [];
  for (const item of params.draft.tech ?? []) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    verifiedTech.push({
      itemId: raw.id,
      title: item.title,
      subCategory: item.subCategory,
      summary: item.summary,
      impact: item.impact,
      devFocus: item.devFocus,
      tags: item.tags.slice(0, 4),
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    });
  }

  const verifiedNews: VerifiedWorldNewsItem[] = [];
  for (const item of params.draft.news) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    verifiedNews.push({
      itemId: raw.id,
      title: item.title,
      subCategory: item.subCategory,
      locationTime: item.locationTime,
      stakeholders: item.stakeholders?.length ? item.stakeholders : undefined,
      summary: item.summary,
      background: item.background,
      perspectives: item.perspectives,
      impact: item.impact,
      followUp: item.followUp,
      tags: item.tags.slice(0, 4),
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    });
  }

  // Deterministic backfill if the LLM omitted an entire non-empty section
  if (verifiedGithub.length === 0 && params.candidates.github.length > 0) {
    for (const raw of params.candidates.github.slice(0, 3)) {
      if (usedIds.has(raw.id)) continue;
      usedIds.add(raw.id);
      selectedRawItems.push(raw);
      verifiedGithub.push({
        itemId: raw.id,
        name: raw.title,
        tagline: truncate(raw.summary, 60),
        highlights: raw.summary,
        tags: raw.meta?.language ? [raw.meta.language] : ["开源"],
        url: raw.url,
        releaseUrl: buildReleaseUrl(raw.url),
        source: raw.source,
        stars: raw.meta?.stars,
        todayStars: raw.meta?.todayStars,
        growthRate: computeStarGrowthRate(raw.meta?.stars, raw.meta?.todayStars),
        forks: raw.meta?.forks,
        language: raw.meta?.language,
        license: raw.meta?.license,
        pushedAt: raw.meta?.pushedAt ?? raw.publishedAt,
      });
    }
  }

  if (verifiedAi.length === 0 && params.candidates.ai.length > 0) {
    for (const raw of params.candidates.ai.slice(0, 3)) {
      if (usedIds.has(raw.id)) continue;
      usedIds.add(raw.id);
      selectedRawItems.push(raw);
      verifiedAi.push({
        itemId: raw.id,
        title: raw.title,
        subCategory: "行业趋势",
        summary: raw.summary,
        impact: "点击原文查看详细进展与社区讨论。",
        tags: ["AI"],
        url: raw.url,
        source: raw.source,
        publishedAt: raw.publishedAt,
      });
    }
  }

  if (verifiedTech.length === 0 && techCandidates.length > 0) {
    for (const raw of techCandidates.slice(0, 3)) {
      if (usedIds.has(raw.id)) continue;
      usedIds.add(raw.id);
      selectedRawItems.push(raw);
      verifiedTech.push({
        itemId: raw.id,
        title: raw.title,
        subCategory: "工程实践",
        summary: raw.summary,
        impact: "来自主流技术博客与开发者社区的当日工程动态。",
        tags: ["技术"],
        url: raw.url,
        source: raw.source,
        publishedAt: raw.publishedAt,
      });
    }
  }

  if (verifiedNews.length === 0 && params.candidates.news.length > 0) {
    for (const raw of params.candidates.news.slice(0, 3)) {
      if (usedIds.has(raw.id)) continue;
      usedIds.add(raw.id);
      selectedRawItems.push(raw);
      verifiedNews.push({
        itemId: raw.id,
        title: raw.title,
        subCategory: "国际动态",
        summary: raw.summary,
        impact: "点击原文了解完整报道。",
        tags: ["时事"],
        url: raw.url,
        source: raw.source,
        publishedAt: raw.publishedAt,
      });
    }
  }

  let verifiedDeepDive: VerifiedDeepDive | undefined;
  if (params.draft.deepDive) {
    const srcRaw = params.draft.deepDive.sourceItemId
      ? byId.get(params.draft.deepDive.sourceItemId)
      : undefined;
    verifiedDeepDive = {
      title: params.draft.deepDive.title,
      category: params.draft.deepDive.category,
      sourceItemId: srcRaw?.id,
      sourceUrl: srcRaw?.url,
      sourceName: srcRaw?.source,
      summary: params.draft.deepDive.summary,
      timeline: params.draft.deepDive.timeline.slice(0, 5),
      keyAngles: params.draft.deepDive.keyAngles.slice(0, 4),
      takeaway: params.draft.deepDive.takeaway,
    };
  }

  const topHighlights =
    params.draft.topHighlights && params.draft.topHighlights.length > 0
      ? params.draft.topHighlights.slice(0, 3)
      : buildDefaultTopHighlights({
          github: verifiedGithub,
          ai: verifiedAi,
          tech: verifiedTech,
          news: verifiedNews,
        });

  const sourceList = [
    ...new Set(selectedRawItems.map((item) => item.source).filter(Boolean)),
  ];

  const baseContent: DigestContent = {
    digestDate: params.digestDate,
    displayDate: params.displayDate,
    issueNumber: params.issueNumber,
    headline: params.draft.headline,
    editorLead: params.draft.editorLead,
    topHighlights,
    github: verifiedGithub,
    ai: verifiedAi,
    tech: verifiedTech,
    news: verifiedNews,
    deepDive: verifiedDeepDive,
    studyModule: buildDeterministicStudyModule(params.digestDate),
    dailyTakeaway: params.draft.dailyTakeaway,
    sourceList,
    generatedAt: (params.now ?? new Date()).toISOString(),
  };

  baseContent.readTimeMinutes = estimateReadTimeMinutes(baseContent);

  return {
    selectedRawItems,
    content: baseContent,
  };
}

/**
 * Deterministic fallback digest used if structured JSON parsing fails repeatedly.
 */
export function buildFallbackDigest(params: {
  digestDate: string;
  displayDate: string;
  issueNumber?: number;
  candidates: {
    github: RawItem[];
    ai: RawItem[];
    tech?: RawItem[];
    news: RawItem[];
  };
}): EditorialGenerationResult {
  const { targetOutputPerCategory } = COLLECTOR_LIMITS;
  const gh = params.candidates.github.slice(0, targetOutputPerCategory.github);
  const ai = params.candidates.ai.slice(0, targetOutputPerCategory.ai);
  const tc = (params.candidates.tech ?? []).slice(0, targetOutputPerCategory.tech);
  const nw = params.candidates.news.slice(0, targetOutputPerCategory.news);

  const verifiedGithub: VerifiedGithubItem[] = gh.map((raw) => ({
    itemId: raw.id,
    name: raw.title,
    tagline: truncate(raw.summary, 60),
    highlights: raw.summary,
    tags: raw.meta?.language ? [raw.meta.language] : ["开源"],
    url: raw.url,
    releaseUrl: buildReleaseUrl(raw.url),
    source: raw.source,
    stars: raw.meta?.stars,
    todayStars: raw.meta?.todayStars,
    growthRate: computeStarGrowthRate(raw.meta?.stars, raw.meta?.todayStars),
    forks: raw.meta?.forks,
    language: raw.meta?.language,
    license: raw.meta?.license,
    pushedAt: raw.meta?.pushedAt ?? raw.publishedAt,
  }));

  const verifiedAi: VerifiedAiItem[] = ai.map((raw) => ({
    itemId: raw.id,
    title: raw.title,
    subCategory: "AI 前沿",
    summary: raw.summary,
    impact: "来自高信噪比 AI 社区与官方渠道的当日热点。",
    tags: ["AI"],
    url: raw.url,
    source: raw.source,
    publishedAt: raw.publishedAt,
  }));

  const verifiedTech: VerifiedTechItem[] = tc.map((raw) => ({
    itemId: raw.id,
    title: raw.title,
    subCategory: "技术资讯",
    summary: raw.summary,
    impact: "来自主流技术博客与工程社区的当日技术动态。",
    tags: ["技术"],
    url: raw.url,
    source: raw.source,
    publishedAt: raw.publishedAt,
  }));

  const verifiedNews: VerifiedWorldNewsItem[] = nw.map((raw) => ({
    itemId: raw.id,
    title: raw.title,
    subCategory: "全球时事",
    summary: raw.summary,
    impact: "来自全球主流媒体与科技财经渠道的当日要闻。",
    tags: ["时事"],
    url: raw.url,
    source: raw.source,
    publishedAt: raw.publishedAt,
  }));

  const selectedRawItems = [...gh, ...ai, ...tc, ...nw];
  const content: DigestContent = {
    digestDate: params.digestDate,
    displayDate: params.displayDate,
    issueNumber: params.issueNumber,
    headline: `${params.displayDate} 开源、AI、工程与全球时事精选`,
    editorLead:
      "今日已完成 GitHub 热门开源、AI 前沿动态、开发者技术资讯与全球时事要闻的自动汇总。以下为按热度与来源权重筛选出的核心条目，可直接点击原文深入阅读。",
    topHighlights: buildDefaultTopHighlights({
      github: verifiedGithub,
      ai: verifiedAi,
      tech: verifiedTech,
      news: verifiedNews,
    }),
    github: verifiedGithub,
    ai: verifiedAi,
    tech: verifiedTech,
    news: verifiedNews,
    studyModule: buildDeterministicStudyModule(params.digestDate),
    dailyTakeaway:
      "本期为自动降级汇总版（模型响应格式异常时的兜底输出），已保留全部核验原文链接与热度指标。",
    sourceList: [...new Set(selectedRawItems.map((i) => i.source).filter(Boolean))],
    generatedAt: new Date().toISOString(),
  };

  content.readTimeMinutes = estimateReadTimeMinutes(content);

  return {
    content,
    selectedRawItems,
    llmProvider: "fallback",
    llmModel: "deterministic",
  };
}

export async function generateDailyDigestContent(
  env: AppEnv,
  params: {
    digestDate: string;
    issueNumber?: number;
    candidates: {
      github: RawItem[];
      ai: RawItem[];
      tech?: RawItem[];
      news: RawItem[];
    };
  }
): Promise<EditorialGenerationResult> {
  const displayDate = formatDisplayDateZh(params.digestDate);
  const totalCandidates =
    params.candidates.github.length +
    params.candidates.ai.length +
    (params.candidates.tech?.length ?? 0) +
    params.candidates.news.length;

  if (totalCandidates === 0) {
    throw new Error("No candidate items collected from any source");
  }

  const messages = buildEditorialMessages({
    displayDate,
    github: params.candidates.github,
    ai: params.candidates.ai,
    tech: params.candidates.tech,
    news: params.candidates.news,
  });

  const completion = await generateEditorialCompletion(env, messages);
  const jsonString = extractJsonObjectString(completion.text);

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(jsonString);
  } catch (parseErr) {
    console.error(
      JSON.stringify({
        message: "llm_json_parse_failed",
        provider: completion.provider,
        model: completion.model,
        preview: completion.text.slice(0, 400),
        error: parseErr instanceof Error ? parseErr.message : String(parseErr),
      })
    );
    throw new Error(
      `LLM (${completion.provider}/${completion.model}) returned invalid JSON`
    );
  }

  const validated = LlmDigestDraftSchema.safeParse(parsedRaw);
  if (!validated.success) {
    console.error(
      JSON.stringify({
        message: "llm_schema_validation_failed",
        provider: completion.provider,
        model: completion.model,
        issues: validated.error.issues.slice(0, 5),
      })
    );
    throw new Error(
      `LLM (${completion.provider}/${completion.model}) output failed schema validation`
    );
  }

  const grounded = groundDraftWithCandidates({
    draft: validated.data,
    digestDate: params.digestDate,
    displayDate,
    issueNumber: params.issueNumber,
    candidates: params.candidates,
  });

  return {
    content: grounded.content,
    selectedRawItems: grounded.selectedRawItems,
    llmProvider: completion.provider,
    llmModel: completion.model,
  };
}
