import {
  JAVA_KNOWLEDGE_BANK,
  JAVA_KNOWLEDGE_DOMAINS,
  type JavaKnowledgeCardSpec,
  type JavaKnowledgeDomain,
} from "../data/java-knowledge";
import {
  LEETCODE_HOT_100,
  type LeetCodeProblemSpec,
} from "../data/leetcode-hot100";
import type {
  AppEnv,
  DailyJavaKnowledgeItem,
  DailyLeetCodeItem,
  DailyStudyModule,
} from "../types";
import { extractJsonObjectString, generateEditorialCompletion } from "./llm";
import { z } from "zod";

const EPOCH_ANCHOR_UTC = Date.UTC(2026, 11, 7); // 2026-12-07 = Day 0

/**
 * Computes a stable non-negative day index from a YYYY-MM-DD digestDate.
 * Same date always yields the exact same LeetCode Hot 100 pair & Java topics.
 */
export function getStudyDayIndex(digestDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(digestDate);
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const ts = Date.UTC(year, month, day);
  const diffDays = Math.floor((ts - EPOCH_ANCHOR_UTC) / 86_400_000);
  return ((diffDays % 10000) + 10000) % 10000;
}

function toDailyLeetCodeItem(
  spec: LeetCodeProblemSpec,
  hotIndex: number
): DailyLeetCodeItem {
  return {
    hotIndex,
    number: spec.number,
    slug: spec.slug,
    title: spec.title,
    difficulty: spec.difficulty,
    topic: spec.topic,
    url: `https://leetcode.cn/problems/${spec.slug}/`,
    prompt: spec.prompt,
    approach: spec.approach,
    timeComplexity: spec.timeComplexity,
    spaceComplexity: spec.spaceComplexity,
    pitfalls: spec.pitfalls,
    javaSnippet: spec.javaSnippet,
  };
}

function toDailyJavaKnowledgeItem(
  spec: JavaKnowledgeCardSpec
): DailyJavaKnowledgeItem {
  return {
    id: spec.id,
    domain: spec.domain,
    title: spec.title,
    frequency: spec.frequency,
    corePrinciple: spec.corePrinciple,
    keyPoints: [...spec.keyPoints],
    pitfall: spec.pitfall,
    interviewQAs: spec.interviewQAs.map((qa) => ({ ...qa })),
    tags: [...spec.tags],
  };
}

/**
 * Deterministically selects today's 2 LeetCode Hot 100 problems + 3 Java backend
 * knowledge cards from 3 distinct domains across the 10 curated Java topics.
 */
export function buildDeterministicStudyModule(
  digestDate: string
): DailyStudyModule {
  const dayIdx = getStudyDayIndex(digestDate);
  const totalLeet = LEETCODE_HOT_100.length; // 100

  // 2 consecutive Hot 100 problems per day -> 50-day full cycle without repeats
  const firstIdx = (dayIdx * 2) % totalLeet;
  const secondIdx = (firstIdx + 1) % totalLeet;
  const p1 = LEETCODE_HOT_100[firstIdx]!;
  const p2 = LEETCODE_HOT_100[secondIdx]!;

  // Pick 3 Java knowledge cards from 3 distinct domains evenly rotating all 10 domains
  const domainCount = JAVA_KNOWLEDGE_DOMAINS.length; // 10
  const byDomain = new Map<JavaKnowledgeDomain, JavaKnowledgeCardSpec[]>();
  for (const domain of JAVA_KNOWLEDGE_DOMAINS) {
    byDomain.set(domain, []);
  }
  for (const card of JAVA_KNOWLEDGE_BANK) {
    byDomain.get(card.domain)?.push(card);
  }

  const chosenJavaCards: DailyJavaKnowledgeItem[] = [];
  const chosenDomains = new Set<JavaKnowledgeDomain>();

  for (let slot = 0; slot < 3; slot++) {
    const domainIdx = (dayIdx * 3 + slot) % domainCount;
    const domain = JAVA_KNOWLEDGE_DOMAINS[domainIdx]!;
    if (chosenDomains.has(domain)) continue;
    chosenDomains.add(domain);

    const cards = byDomain.get(domain) ?? [];
    if (cards.length === 0) continue;

    // Cycle smoothly through each domain's cards across passes
    const passIdx = Math.floor((dayIdx * 3 + slot) / domainCount);
    const card = cards[passIdx % cards.length]!;
    chosenJavaCards.push(toDailyJavaKnowledgeItem(card));
  }

  const cycleNumber = Math.floor((dayIdx * 2) / totalLeet) + 1;

  return {
    dayLabel: `Hot 100 第 ${firstIdx + 1}–${secondIdx + 1} 题 · 第 ${cycleNumber} 轮`,
    hot100StartIndex: firstIdx + 1,
    hot100Total: totalLeet,
    leetcode: [
      toDailyLeetCodeItem(p1, firstIdx + 1),
      toDailyLeetCodeItem(p2, secondIdx + 1),
    ],
    javaTopics: chosenJavaCards,
  };
}

const StudyEnrichmentSchema = z.object({
  leetcodeTips: z
    .array(
      z.object({
        number: z.number(),
        interviewTip: z.string().min(1),
      })
    )
    .optional()
    .default([]),
  javaTips: z
    .array(
      z.object({
        id: z.string().min(1),
        dailyFollowUp: z.string().min(1),
      })
    )
    .optional()
    .default([]),
});

/**
 * Optionally uses Workers AI in an isolated workflow step to append fresh
 * senior-interviewer follow-up hints while keeping all problem IDs, URLs,
 * code snippets, and technical facts 100% grounded in the verified local bank.
 */
export async function generateDailyStudyModule(
  env: AppEnv,
  digestDate: string
): Promise<DailyStudyModule> {
  const base = buildDeterministicStudyModule(digestDate);

  try {
    const messages = [
      {
        role: "system" as const,
        content: [
          "你是一位资深 Java 后端架构师兼大厂面试官。",
          "请为今日的 2 道力扣 Hot 100 题目和 3 个 Java 核心知识点，各自补充一条简练、高含金量的「面试官实战追问提示」（每条 45~85 字，简体中文，直击考察点与工程落地）。",
          "只输出严格合法的单个 JSON 对象，不要包含 Markdown 代码块或任何额外文字。",
        ].join("\n"),
      },
      {
        role: "user" as const,
        content: [
          `日期：${digestDate}`,
          "今日力扣题目：",
          ...base.leetcode.map(
            (p) => `- #${p.number} ${p.title}（${p.topic} / ${p.difficulty}）：${p.approach}`
          ),
          "",
          "今日 Java 知识点：",
          ...base.javaTopics.map(
            (j) => `- [${j.id}] (${j.domain}) ${j.title}：${j.corePrinciple}`
          ),
          "",
          "请严格按以下 JSON 格式返回：",
          JSON.stringify(
            {
              leetcodeTips: [
                { number: base.leetcode[0]!.number, interviewTip: "面试官延伸追问与变形思路" },
                { number: base.leetcode[1]!.number, interviewTip: "面试官延伸追问与变形思路" },
              ],
              javaTips: base.javaTopics.map((j) => ({
                id: j.id,
                dailyFollowUp: "结合真实生产场景的面试官连环追问与答题切入点",
              })),
            },
            null,
            2
          ),
        ].join("\n"),
      },
    ];

    const completion = await generateEditorialCompletion(env, messages);
    const jsonString = extractJsonObjectString(completion.text);
    const parsed = StudyEnrichmentSchema.safeParse(JSON.parse(jsonString));
    if (!parsed.success) {
      return base;
    }

    const leetTipMap = new Map(
      parsed.data.leetcodeTips.map((t) => [t.number, t.interviewTip.trim()])
    );
    const javaTipMap = new Map(
      parsed.data.javaTips.map((t) => [t.id, t.dailyFollowUp.trim()])
    );

    return {
      ...base,
      leetcode: base.leetcode.map((item) => ({
        ...item,
        interviewTip: leetTipMap.get(item.number) || item.interviewTip,
      })),
      javaTopics: base.javaTopics.map((item) => ({
        ...item,
        dailyFollowUp: javaTipMap.get(item.id) || item.dailyFollowUp,
      })),
    };
  } catch {
    // Graceful fallback: local bank is already complete and interview-ready
    return base;
  }
}

/**
 * Returns the complete verified study catalog for the /study explorer page.
 */
export function getFullStudyBank(digestDate: string) {
  const today = buildDeterministicStudyModule(digestDate);
  return {
    digestDate,
    today,
    leetcodeTotal: LEETCODE_HOT_100.length,
    leetcodeTopics: [...new Set(LEETCODE_HOT_100.map((p) => p.topic))],
    leetcode: LEETCODE_HOT_100.map((spec, idx) =>
      toDailyLeetCodeItem(spec, idx + 1)
    ),
    javaDomains: [...JAVA_KNOWLEDGE_DOMAINS],
    javaTopics: JAVA_KNOWLEDGE_BANK.map(toDailyJavaKnowledgeItem),
  };
}
