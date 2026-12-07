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
  // ======================== AI 热点 ========================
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

  // ======================== 时事新闻 ========================
  {
    id: "google-news-cn-top",
    name: "Google News 要闻",
    url: "https://news.google.com/rss?hl=zh-CN&gl=CN&ceid=CN:zh-Hans",
    category: "news",
    maxItems: 12,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "google-news-cn-world",
    name: "Google News 国际",
    url: "https://news.google.com/rss/headlines/section/topic/WORLD?hl=zh-CN&gl=CN&ceid=CN:zh-Hans",
    category: "news",
    maxItems: 10,
    weight: 1.3,
    enabled: true,
  },
  {
    id: "google-news-cn-business",
    name: "Google News 财经",
    url: "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=zh-CN&gl=CN&ceid=CN:zh-Hans",
    category: "news",
    maxItems: 8,
    weight: 1.2,
    enabled: true,
  },
  {
    id: "bbc-world",
    name: "BBC World",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "news",
    maxItems: 10,
    weight: 1.2,
    enabled: true,
  },
  {
    id: "npr-world",
    name: "NPR World",
    url: "https://feeds.npr.org/1004/rss.xml",
    category: "news",
    maxItems: 8,
    weight: 1.1,
    enabled: true,
  },
  {
    id: "36kr-news",
    name: "36氪",
    url: "https://36kr.com/feed",
    category: "news",
    maxItems: 8,
    weight: 1.0,
    enabled: true,
  },
];

export const COLLECTOR_LIMITS = {
  /** Max candidate items per category sent to the LLM editorial stage */
  maxCandidatesPerCategory: {
    github: 16,
    ai: 20,
    news: 20,
  },
  /** Target item counts in the final daily digest */
  targetOutputPerCategory: {
    github: 5,
    ai: 6,
    news: 6,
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
