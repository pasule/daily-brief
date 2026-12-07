import { z } from "zod";

export type Category = "github" | "ai" | "news";

export interface RawItem {
  /** Short deterministic ID assigned during pipeline (e.g. "gh-1", "ai-3") */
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
    language?: string;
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

const NormalizedItemIdSchema = z
  .string()
  .transform((id) => id.trim().replace(/^\[+|\]+$/g, ""));

const NormalizedTagsSchema = z
  .union([z.array(z.string()), z.null(), z.undefined()])
  .transform((arr) =>
    Array.isArray(arr)
      ? arr.map((t) => t.trim()).filter(Boolean).slice(0, 4)
      : []
  );

export const DigestGithubItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  name: NormalizedTextSchema,
  tagline: NormalizedTextSchema,
  highlights: NormalizedTextSchema,
  tags: NormalizedTagsSchema,
});

export const DigestNewsItemSchema = z.object({
  itemId: NormalizedItemIdSchema,
  title: NormalizedTextSchema,
  summary: NormalizedTextSchema,
  impact: NormalizedTextSchema,
  tags: NormalizedTagsSchema,
});

export const LlmDigestDraftSchema = z.object({
  headline: NormalizedTextSchema,
  editorLead: NormalizedTextSchema,
  github: z.array(DigestGithubItemSchema).default([]),
  ai: z.array(DigestNewsItemSchema).default([]),
  news: z.array(DigestNewsItemSchema).default([]),
  dailyTakeaway: NormalizedTextSchema,
});

export type LlmDigestDraft = z.infer<typeof LlmDigestDraftSchema>;

export interface VerifiedGithubItem {
  itemId: string;
  name: string;
  tagline: string;
  highlights: string;
  tags: string[];
  url: string;
  source: string;
  stars?: number;
  todayStars?: number;
  language?: string;
}

export interface VerifiedNewsItem {
  itemId: string;
  title: string;
  summary: string;
  impact: string;
  tags: string[];
  url: string;
  source: string;
  publishedAt?: string;
}

export interface DigestContent {
  digestDate: string;
  displayDate: string;
  headline: string;
  editorLead: string;
  github: VerifiedGithubItem[];
  ai: VerifiedNewsItem[];
  news: VerifiedNewsItem[];
  dailyTakeaway: string;
  generatedAt: string;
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
 * Non-secret bindings (AI, DB, EMAIL, DAILY_DIGEST_WORKFLOW, vars) come from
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

export type AppEnv = Env & SecretBindings;
