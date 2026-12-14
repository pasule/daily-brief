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
  summary: string;
  background?: string;
  perspectives?: string;
  impact: string;
  followUp?: string;
  tags: string[];
  url: string;
  source: string;
  publishedAt?: string;
}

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
  hotIndex: number;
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
  dailyFollowUp?: string;
}

export interface DailyStudyModule {
  dayLabel: string;
  hot100StartIndex: number;
  hot100Total: number;
  leetcode: DailyLeetCodeItem[];
  javaTopics: DailyJavaKnowledgeItem[];
}

export interface StudyBankResponse {
  siteMeta: SiteMeta;
  digestDate: string;
  today: DailyStudyModule;
  leetcodeTotal: number;
  leetcodeTopics: string[];
  leetcode: DailyLeetCodeItem[];
  javaDomains: string[];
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

export interface DigestSummaryRow {
  id: string;
  digest_date: string;
  headline: string;
  editor_lead: string;
  item_count: number;
  email_status: string;
  llm_provider: string;
  llm_model: string;
  created_at: string;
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

export interface SiteMeta {
  siteTitle: string;
  siteSubtitle: string;
}

export interface DigestDetailResponse {
  id: string;
  digestDate: string;
  issueNumber: number;
  emailStatus: "pending" | "sent" | "failed" | "skipped";
  llmProvider: string;
  llmModel: string;
  createdAt: string;
  content: DigestContent;
  prevDate: string | null;
  nextDate: string | null;
  repoTrends: RepoTrendSeries[];
  historyStats: DigestHistoryStat[];
  siteMeta: SiteMeta;
}

export interface LatestDigestResponse {
  siteMeta: SiteMeta;
  latest: DigestDetailResponse | null;
  recent: DigestSummaryRow[];
  totalIssues: number;
  historyStats: DigestHistoryStat[];
}

export interface ArchiveListResponse {
  items: DigestSummaryRow[];
  total: number;
}

export interface TopTrackedRepo {
  repoName: string;
  latestDate: string;
  stars: number;
  todayStars: number;
  forks: number | null;
  language: string | null;
  license: string | null;
  url: string;
  appearances: number;
}

export interface TrendsAnalyticsResponse {
  siteMeta: SiteMeta;
  totalIssues: number;
  historyStats: DigestHistoryStat[];
  topRepos: TopTrackedRepo[];
  repoTrends: RepoTrendSeries[];
}
