import { COLLECTOR_LIMITS } from "../config/sources";
import { buildEditorialMessages } from "../prompts/daily-brief";
import {
  type AppEnv,
  type DigestContent,
  type LlmDigestDraft,
  LlmDigestDraftSchema,
  type RawItem,
  type VerifiedGithubItem,
  type VerifiedNewsItem,
} from "../types";
import { formatDisplayDateZh } from "../utils/date";
import { truncate } from "../utils/text";
import { extractJsonObjectString, generateEditorialCompletion } from "./llm";

export interface EditorialGenerationResult {
  content: DigestContent;
  selectedRawItems: RawItem[];
  llmProvider: string;
  llmModel: string;
}

/**
 * Grounds every LLM-selected item back to authentic collected RawItem URLs and metadata.
 * Prevents hallucinated links or invented star counts from ever entering the digest.
 */
export function groundDraftWithCandidates(params: {
  draft: LlmDigestDraft;
  digestDate: string;
  displayDate: string;
  candidates: { github: RawItem[]; ai: RawItem[]; news: RawItem[] };
  now?: Date;
}): { content: DigestContent; selectedRawItems: RawItem[] } {
  const allCandidates = [
    ...params.candidates.github,
    ...params.candidates.ai,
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
    verifiedGithub.push({
      itemId: raw.id,
      name: item.name || raw.title,
      tagline: item.tagline,
      highlights: item.highlights,
      tags: item.tags.slice(0, 4),
      url: raw.url,
      source: raw.source,
      stars: raw.meta?.stars,
      todayStars: raw.meta?.todayStars,
      language: raw.meta?.language,
    });
  }

  const verifiedAi: VerifiedNewsItem[] = [];
  for (const item of params.draft.ai) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    verifiedAi.push({
      itemId: raw.id,
      title: item.title,
      summary: item.summary,
      impact: item.impact,
      tags: item.tags.slice(0, 3),
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    });
  }

  const verifiedNews: VerifiedNewsItem[] = [];
  for (const item of params.draft.news) {
    const raw = byId.get(item.itemId);
    if (!raw || usedIds.has(raw.id)) continue;
    usedIds.add(raw.id);
    selectedRawItems.push(raw);
    verifiedNews.push({
      itemId: raw.id,
      title: item.title,
      summary: item.summary,
      impact: item.impact,
      tags: item.tags.slice(0, 3),
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    });
  }

  // If the LLM omitted an entire non-empty section, backfill top 3 deterministically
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
        source: raw.source,
        stars: raw.meta?.stars,
        todayStars: raw.meta?.todayStars,
        language: raw.meta?.language,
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
        summary: raw.summary,
        impact: "点击原文查看详细进展与社区讨论。",
        tags: ["AI"],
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
        summary: raw.summary,
        impact: "点击原文了解完整报道。",
        tags: ["时事"],
        url: raw.url,
        source: raw.source,
        publishedAt: raw.publishedAt,
      });
    }
  }

  return {
    selectedRawItems,
    content: {
      digestDate: params.digestDate,
      displayDate: params.displayDate,
      headline: params.draft.headline,
      editorLead: params.draft.editorLead,
      github: verifiedGithub,
      ai: verifiedAi,
      news: verifiedNews,
      dailyTakeaway: params.draft.dailyTakeaway,
      generatedAt: (params.now ?? new Date()).toISOString(),
    },
  };
}

/**
 * Deterministic fallback digest used if structured JSON parsing fails repeatedly.
 */
export function buildFallbackDigest(params: {
  digestDate: string;
  displayDate: string;
  candidates: { github: RawItem[]; ai: RawItem[]; news: RawItem[] };
}): EditorialGenerationResult {
  const { targetOutputPerCategory } = COLLECTOR_LIMITS;
  const gh = params.candidates.github.slice(0, targetOutputPerCategory.github);
  const ai = params.candidates.ai.slice(0, targetOutputPerCategory.ai);
  const nw = params.candidates.news.slice(0, targetOutputPerCategory.news);

  const content: DigestContent = {
    digestDate: params.digestDate,
    displayDate: params.displayDate,
    headline: `${params.displayDate} 开源、AI 与全球时事精选`,
    editorLead:
      "今日已完成 GitHub 热门开源、AI 前沿动态与全球时事要闻的自动汇总。以下为按热度与来源权重筛选出的核心条目，可直接点击原文深入阅读。",
    github: gh.map((raw) => ({
      itemId: raw.id,
      name: raw.title,
      tagline: truncate(raw.summary, 60),
      highlights: raw.summary,
      tags: raw.meta?.language ? [raw.meta.language] : ["开源"],
      url: raw.url,
      source: raw.source,
      stars: raw.meta?.stars,
      todayStars: raw.meta?.todayStars,
      language: raw.meta?.language,
    })),
    ai: ai.map((raw) => ({
      itemId: raw.id,
      title: raw.title,
      summary: raw.summary,
      impact: "来自高信噪比 AI 社区与官方渠道的当日热点。",
      tags: ["AI"],
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    })),
    news: nw.map((raw) => ({
      itemId: raw.id,
      title: raw.title,
      summary: raw.summary,
      impact: "来自全球主流媒体与科技财经渠道的当日要闻。",
      tags: ["时事"],
      url: raw.url,
      source: raw.source,
      publishedAt: raw.publishedAt,
    })),
    dailyTakeaway:
      "本期为自动降级汇总版（模型响应格式异常时的兜底输出），已保留全部核验原文链接与热度指标。",
    generatedAt: new Date().toISOString(),
  };

  return {
    content,
    selectedRawItems: [...gh, ...ai, ...nw],
    llmProvider: "fallback",
    llmModel: "deterministic",
  };
}

export async function generateDailyDigestContent(
  env: AppEnv,
  params: {
    digestDate: string;
    candidates: { github: RawItem[]; ai: RawItem[]; news: RawItem[] };
  }
): Promise<EditorialGenerationResult> {
  const displayDate = formatDisplayDateZh(params.digestDate);
  const totalCandidates =
    params.candidates.github.length +
    params.candidates.ai.length +
    params.candidates.news.length;

  if (totalCandidates === 0) {
    throw new Error("No candidate items collected from any source");
  }

  const messages = buildEditorialMessages({
    displayDate,
    github: params.candidates.github,
    ai: params.candidates.ai,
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
    candidates: params.candidates,
  });

  return {
    content: grounded.content,
    selectedRawItems: grounded.selectedRawItems,
    llmProvider: completion.provider,
    llmModel: completion.model,
  };
}
