import type { Category } from "../types";

export interface RssFeedConfig {
  id: string;
  name: string;
  url: string;
  category: Category;
  maxItems: number;
  /** Optional priority bonus when ranking items */
  weight?: number;
  enabled: boolean;
}

/**
 * Centralized source configuration.
 * Add, remove, or toggle any RSS feed here without touching collector logic.
 */
export const RSS_FEEDS: RssFeedConfig[] = [
  // ======================== AI 前沿 ========================
  {
    id: "openai-news",
    name: "OpenAI News",
    url: "https://openai.com/news/rss.xml",
    category: "ai",
    maxItems: 8,
    weight: 1.5,
    enabled: true,
  },
  {
    id: "google-ai-blog",
    name: "Google AI Blog",
    url: "https://blog.google/technology/ai/rss/",
    category: "ai",
    maxItems: 8,
    weight: 1.4,
    enabled: true,
  },
  {
    id: "huggingface-blog",
    name: "Hugging Face Blog",
    url: "https://huggingface.co/blog/feed.xml",
    category: "ai",
    maxItems: 8,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "techcrunch-ai",
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    category: "ai",
    maxItems: 10,
    weight: 1.2,
    enabled: true,
  },
  {
    id: "mit-tech-review-ai",
    name: "MIT Tech Review AI",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed",
    category: "ai",
    maxItems: 8,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "the-verge-ai",
    name: "The Verge AI",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
    category: "ai",
    maxItems: 8,
    weight: 1.1,
    enabled: true,
  },

  // ======================== 技术资讯（Java/Spring · 前端 · 云原生 · 开发工具） ========================
  {
    id: "spring-blog",
    name: "Spring Blog",
    url: "https://spring.io/blog.atom",
    category: "tech",
    maxItems: 8,
    weight: 1.5,
    enabled: true,
  },
  {
    id: "infoq-news",
    name: "InfoQ",
    url: "https://feed.infoq.com/",
    category: "tech",
    maxItems: 10,
    weight: 1.4,
    enabled: true,
  },
  {
    id: "cloudflare-blog",
    name: "Cloudflare Blog",
    url: "https://blog.cloudflare.com/rss/",
    category: "tech",
    maxItems: 8,
    weight: 1.4,
    enabled: true,
  },
  {
    id: "github-changelog",
    name: "GitHub Changelog",
    url: "https://github.blog/changelog/feed/",
    category: "tech",
    maxItems: 8,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "web-dev-blog",
    name: "web.dev",
    url: "https://web.dev/static/blog/feed.xml",
    category: "tech",
    maxItems: 8,
    weight: 1.2,
    enabled: true,
  },
  {
    id: "postgresql-news",
    name: "PostgreSQL News",
    url: "https://www.postgresql.org/news.rss",
    category: "tech",
    maxItems: 6,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "kubernetes-blog",
    name: "Kubernetes Blog",
    url: "https://kubernetes.io/feed.xml",
    category: "tech",
    maxItems: 6,
    weight: 1.2,
    enabled: true,
  },

  // ======================== 全球时事 ========================
  {
    id: "bbc-chinese",
    name: "BBC 中文",
    url: "https://feeds.bbci.co.uk/zhongwen/simp/rss.xml",
    category: "news",
    maxItems: 10,
    weight: 1.8,
    enabled: true,
  },
  {
    id: "bbc-world",
    name: "BBC World",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "news",
    maxItems: 10,
    weight: 1.6,
    enabled: true,
  },
  {
    id: "nyt-world",
    name: "NYT World",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    category: "news",
    maxItems: 10,
    weight: 1.6,
    enabled: true,
  },
  {
    id: "nyt-business",
    name: "NYT Business",
    url: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
    category: "news",
    maxItems: 8,
    weight: 1.5,
    enabled: true,
  },
  {
    id: "guardian-world",
    name: "The Guardian World",
    url: "https://www.theguardian.com/world/rss",
    category: "news",
    maxItems: 8,
    weight: 1.4,
    enabled: true,
  },
  {
    id: "npr-world",
    name: "NPR World",
    url: "https://feeds.npr.org/1004/rss.xml",
    category: "news",
    maxItems: 8,
    weight: 1.4,
    enabled: true,
  },
  {
    id: "aljazeera-world",
    name: "Al Jazeera",
    url: "https://www.aljazeera.com/xml/rss/all.xml",
    category: "news",
    maxItems: 8,
    weight: 1.3,
    enabled: true,
  },
];

export const COLLECTOR_LIMITS = {
  /** Max candidate items per category sent to the LLM editorial stage */
  maxCandidatesPerCategory: {
    github: 16,
    ai: 18,
    tech: 16,
    news: 18,
  },
  /** Target item counts in the final daily digest */
  targetOutputPerCategory: {
    github: 5,
    ai: 5,
    tech: 4,
    news: 5,
  },
  /** Only consider RSS/API items published within the last N hours */
  maxItemAgeHours: 72,
  /** Per-request network timeout in milliseconds */
  fetchTimeoutMs: 12_000,
  /** Max bytes read per upstream feed/page to stay well within Worker memory limits */
  maxResponseBytes: 1_048_576,
} as const;

export const AI_KEYWORDS_REGEX =
  /\b(ai|llm|llms|gpt|claude|gemini|openai|anthropic|deepmind|deepseek|qwen|llama|mistral|xai|grok|agent|agentic|mcp|rag|diffusion|transformer|multimodal|vlm|inference|gpu|nvidia|cuda|hugging\s*face|benchmark|reasoning|fine-?tun|open\s*weights|model\s*release|copilot|cursor)\b/i;

export const TECH_KEYWORDS_REGEX =
  /\b(java|jvm|spring\s*boot|spring|kotlin|jdk|maven|gradle|postgres|postgresql|sqlite|mysql|redis|kafka|docker|kubernetes|k8s|helm|terraform|cloudflare|wasm|webassembly|typescript|react|vite|next\.?js|tailwind|css|node\.?js|bun|deno|rust|golang|go\s+1\.|linux|kernel|git|github|vscode|jetbrains|ci\/cd|observability|opentelemetry|graphql|grpc|http\/3)\b/i;
