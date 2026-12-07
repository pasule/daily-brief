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

export const DigestGithubItemSchema = z.object({
  itemId: z.string(),
  name: z.string().min(1),
  tagline: z.string().min(1),
  highlights: z.string().min(1),
  tags: z.array(z.string()).max(4).default([]),
});

export const DigestNewsItemSchema = z.object({
  itemId: z.string(),
  title: z.string().min(1),
  summary: z.string().min(1),
  impact: z.string().min(1),
  tags: z.array(z.string()).max(3).default([]),
});

export const LlmDigestDraftSchema = z.object({
  headline: z.string().min(4),
  editorLead: z.string().min(10),
  github: z.array(DigestGithubItemSchema).default([]),
  ai: z.array(DigestNewsItemSchema).default([]),
  news: z.array(DigestNewsItemSchema).default([]),
  dailyTakeaway: z.string().min(10),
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
