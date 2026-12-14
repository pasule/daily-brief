import { z } from "zod";

export type Category = "github" | "ai" | "tech" | "news";

export interface RawItem {
  /** Short deterministic ID assigned during pipeline (e.g. "gh-1", "ai-3", "tc-2", "nw-1") */
  id: string;
  category: Category;
  title: string;
  url: string;
  canonicalUrl: string;
  urlHash: string;
  source: string;
  summary: string;
  publishedAt?: string;
  /** Engagement metrics (GitHub stars, HN points, HF upvotes, etc.) */
  score?: number;
  meta?: {
    stars?: number;
    todayStars?: number;
    forks?: number;
    language?: string;
    license?: string;
    pushedAt?: string;
    topics?: string[];
    points?: number;
    comments?: number;
    upvotes?: number;
  };
}

export interface CollectorResult {
  category: Category;
  items: RawItem[];
  sourceStats: Array<{
    source: string;
    ok: boolean;
    count: number;
    error?: string;
  }>;
}

const NormalizedTextSchema = z
  .union([
    z.string(),
    z.array(z.string()).transform((parts) => parts.map((p) => p.trim()).filter(Boolean).join("；")),
  ])
  .transform((s) => s.trim())
  .pipe(z.string().min(1));

const OptionalTextSchema = z
  .union([
    z.string(),
    z.array(z.string()).transform((parts) => parts.map((p) => p.trim()).filter(Boolean).join("；")),
    z.null(),
    z.undefined(),
  ])
  .transform((val) => {
    if (typeof val !== "string") return undefined;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  })
  .optional();

const NormalizedItemIdSchema = z
  .string()
  .transform((id) => id.trim().replace(/^\[+|\]+$/g, ""));

const NormalizedTagsSchema = z
  .union([z.array(z.string()), z.null(), z.undefined()])
  .transform((arr) =>
    Array.isArray(arr)
      ? arr.map((t) => t.trim()).filter(Boolean).slice(0, 5)
      : []
  );

const NormalizedStringListSchema = z
  .union([z.array(z.string()), z.null(), z.undefined()])
  .transform((arr) =>
    Array.isArray(arr)
      ? arr.map((t) => t.trim()).filter(Boolean).slice(0, 6)
      : []
  );

export const KeyMetricSchema = z.object({
  label: NormalizedTextSchema,
  value: NormalizedTextSchema,
});

export const TopHighlightSchema = z.object({
  title: NormalizedTextSchema,
  category: NormalizedTextSchema,
  summary: NormalizedTextSchema,
  anchorId: OptionalTextSchema,
});

export const DigestGithubItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  name: NormalizedTextSchema,
  tagline: NormalizedTextSchema,
  highlights: NormalizedTextSchema,
  coreFeatures: NormalizedStringListSchema.optional(),
  useCases: OptionalTextSchema,
  devPerspective: OptionalTextSchema,
  whyTrending: OptionalTextSchema,
  tags: NormalizedTagsSchema,
});

export const DigestAiItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  title: NormalizedTextSchema,
  subCategory: OptionalTextSchema,
  summary: NormalizedTextSchema,
  keyMetrics: z.array(KeyMetricSchema).optional(),
  improvements: OptionalTextSchema,
  impact: NormalizedTextSchema,
  devFocus: OptionalTextSchema,
  tags: NormalizedTagsSchema,
});

export const DigestTechItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  title: NormalizedTextSchema,
  subCategory: OptionalTextSchema,
  summary: NormalizedTextSchema,
  impact: NormalizedTextSchema,
  devFocus: OptionalTextSchema,
  tags: NormalizedTagsSchema,
});

export const DigestWorldNewsItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  title: NormalizedTextSchema,
  subCategory: OptionalTextSchema,
  locationTime: OptionalTextSchema,
  stakeholders: NormalizedStringListSchema.optional(),
  summary: NormalizedTextSchema,
  background: OptionalTextSchema,
  perspectives: OptionalTextSchema,
  impact: NormalizedTextSchema,
  followUp: OptionalTextSchema,
  tags: NormalizedTagsSchema,
});

export const DeepDiveTimelineEventSchema = z.object({
  date: NormalizedTextSchema,
  event: NormalizedTextSchema,
});

export const DeepDiveAngleSchema = z.object({
  angle: NormalizedTextSchema,
  detail: NormalizedTextSchema,
});

export const DeepDiveSchema = z.object({
  title: NormalizedTextSchema,
  category: NormalizedTextSchema,
  sourceItemId: OptionalTextSchema,
  summary: NormalizedTextSchema,
  timeline: z.array(DeepDiveTimelineEventSchema).optional().default([]),
  keyAngles: z.array(DeepDiveAngleSchema).optional().default([]),
  takeaway: NormalizedTextSchema,
});

export const LlmDigestDraftSchema = z.object({
  headline: NormalizedTextSchema,
  editorLead: NormalizedTextSchema,
  topHighlights: z.array(TopHighlightSchema).optional().default([]),
  github: z.array(DigestGithubItemSchema).default([]),
  ai: z.array(DigestAiItemSchema).default([]),
  tech: z.array(DigestTechItemSchema).optional().default([]),
  news: z.array(DigestWorldNewsItemSchema).default([]),
  deepDive: DeepDiveSchema.optional(),
  dailyTakeaway: NormalizedTextSchema,
});

export type LlmDigestDraft = z.infer<typeof LlmDigestDraftSchema>;

export interface KeyMetric {
  label: string;
  value: string;
}

export interface TopHighlight {
  title: string;
  category: string;
  summary: string;
  anchorId?: string;
}

export interface VerifiedGithubItem {
  itemId: string;
  name: string;
  tagline: string;
  highlights: string;
  coreFeatures?: string[];
  useCases?: string;
  devPerspective?: string;
  whyTrending?: string;
  tags: string[];
  url: string;
  releaseUrl?: string;
  source: string;
  stars?: number;
  todayStars?: number;
  /** Deterministic daily growth percentage calculated from stars & todayStars */
  growthRate?: number;
  forks?: number;
  language?: string;
  license?: string;
  pushedAt?: string;
}

export interface VerifiedAiItem {
  itemId: string;
  title: string;
  subCategory?: string;
  summary: string;
  keyMetrics?: KeyMetric[];
  improvements?: string;
  impact: string;
  devFocus?: string;
  tags: string[];
  url: string;
  source: string;
  publishedAt?: string;
}

export interface VerifiedTechItem {
  itemId: string;
  title: string;
  subCategory?: string;
  summary: string;
  impact: string;
  devFocus?: string;
  tags: string[];
  url: string;
  source: string;
  publishedAt?: string;
}

export interface VerifiedWorldNewsItem {
  itemId: string;
  title: string;
  subCategory?: string;
  locationTime?: string;
  stakeholders?: string[];
  /** Confirmed objective facts */
  summary: string;
  background?: string;
  /** Stakeholder responses and positions */
  perspectives?: string;
  /** AI editorial analysis / potential impact */
  impact: string;
  followUp?: string;
  tags: string[];
  url: string;
  source: string;
  publishedAt?: string;
}

/** Alias retained for backward compatibility with older tests/consumers */
export type VerifiedNewsItem = VerifiedWorldNewsItem;

export interface VerifiedDeepDive {
  title: string;
  category: string;
  sourceItemId?: string;
  sourceUrl?: string;
  sourceName?: string;
  summary: string;
  timeline: Array<{ date: string; event: string }>;
  keyAngles: Array<{ angle: string; detail: string }>;
  takeaway: string;
}

export interface DailyLeetCodeItem {
  /** 1-based position in LeetCode Hot 100 */
  hotIndex: number;
  /** Official LeetCode problem ID */
  number: number;
  slug: string;
  title: string;
  difficulty: "简单" | "中等" | "困难";
  topic: string;
  url: string;
  prompt: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  pitfalls: string;
  javaSnippet: string;
  /** Optional fresh AI-generated interviewer follow-up tip */
  interviewTip?: string;
}

export interface DailyJavaKnowledgeItem {
  id: string;
  domain: string;
  title: string;
  frequency: "高频必考" | "核心进阶" | "架构实战";
  corePrinciple: string;
  keyPoints: string[];
  pitfall: string;
  interviewQAs: Array<{ q: string; a: string }>;
  tags: string[];
  /** Optional fresh AI-generated daily production follow-up */
  dailyFollowUp?: string;
}

export interface DailyStudyModule {
  dayLabel: string;
  hot100StartIndex: number;
  hot100Total: number;
  leetcode: DailyLeetCodeItem[];
  javaTopics: DailyJavaKnowledgeItem[];
}

export interface DigestContent {
  digestDate: string;
  displayDate: string;
  issueNumber?: number;
  readTimeMinutes?: number;
  headline: string;
  editorLead: string;
  topHighlights?: TopHighlight[];
  github: VerifiedGithubItem[];
  ai: VerifiedAiItem[];
  tech?: VerifiedTechItem[];
  news: VerifiedWorldNewsItem[];
  deepDive?: VerifiedDeepDive;
  studyModule?: DailyStudyModule;
  dailyTakeaway: string;
  sourceList?: string[];
  generatedAt: string;
}

export interface RepoStarPoint {
  date: string;
  stars: number;
  todayStars: number;
  forks?: number;
}

export interface RepoTrendSeries {
  repoName: string;
  language?: string;
  url: string;
  points: RepoStarPoint[];
}

export interface DigestHistoryStat {
  digestDate: string;
  headline: string;
  githubCount: number;
  aiCount: number;
  techCount: number;
  newsCount: number;
  totalItems: number;
  totalTodayStars: number;
}

export interface DigestRecord {
  id: string;
  digest_date: string;
  headline: string;
  editor_lead: string;
  content_json: string;
  html_content: string;
  text_content: string;
  item_count: number;
  llm_provider: string;
  llm_model: string;
  email_status: "pending" | "sent" | "failed" | "skipped";
  email_message_id: string | null;
  email_error: string | null;
  workflow_instance_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkflowRunRecord {
  id: string;
  digest_date: string;
  trigger_type: "cron" | "manual";
  status: "running" | "succeeded" | "failed";
  stats_json: string | null;
  error_message: string | null;
  started_at: string;
  finished_at: string | null;
}

export interface DigestWorkflowParams {
  triggerType: "cron" | "manual";
  digestDate?: string;
  dryRun?: boolean;
  skipDedup?: boolean;
}

/**
 * Secret bindings injected via `wrangler secret put` or `.dev.vars`.
 * Non-secret bindings (AI, DB, EMAIL, ASSETS, DAILY_DIGEST_WORKFLOW, vars) come from
 * the generated `Env` type created by `npm run cf-typegen`.
 */
export interface SecretBindings {
  RECIPIENT_EMAIL?: string;
  ADMIN_TOKEN?: string;
  GITHUB_TOKEN?: string;
  GEMINI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;
  RESEND_API_KEY?: string;
}

export type AppEnv = Env & SecretBindings & { ASSETS?: Fetcher };
