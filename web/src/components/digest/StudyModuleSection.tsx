import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/uisdk/TechToaster";
import { useStudyProgress } from "@/lib/study-progress";
import type {
  DailyJavaKnowledgeItem,
  DailyLeetCodeItem,
  DailyStudyModule,
} from "@/types/digest";

export interface StudyModuleSectionProps {
  studyModule: DailyStudyModule;
  onNavigate?: (path: string) => void;
}

export function getDifficultyBadgeVariant(
  difficulty: DailyLeetCodeItem["difficulty"]
): "emerald" | "amber" | "crimson" {
  if (difficulty === "简单") return "emerald";
  if (difficulty === "困难") return "crimson";
  return "amber";
}

export function getDomainBadgeVariant(
  domain: string
): "crimson" | "indigo" | "emerald" | "sky" | "amber" | "slate" {
  switch (domain) {
    case "Spring Boot":
      return "emerald";
    case "Redis":
      return "crimson";
    case "MySQL":
    case "数据库索引":
      return "indigo";
    case "MQ":
    case "Jenkins":
      return "amber";
    case "Docker":
    case "计算机网络":
      return "sky";
    default:
      return "slate";
  }
}

export function LeetCodeCard({
  problem,
  solved,
  onToggleSolved,
}: {
  problem: DailyLeetCodeItem;
  solved: boolean;
  onToggleSolved: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(problem.javaSnippet);
      setCopied(true);
      toast(`已复制 LC #${problem.number} Java 核心代码`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast("复制失败", { description: "请手动选中代码块复制" });
    }
  };

  return (
    <SpotlightCard
      className={
        solved
          ? "border-[#1F6F54]/45 bg-card dark:border-[#4CB38D]/40"
          : "hover:border-foreground/25"
      }
    >
      <article className="space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#2B4C7E] dark:text-[#6F94CC]">
                Hot #{problem.hotIndex} · LC {problem.number}
              </span>
              <Badge variant={getDifficultyBadgeVariant(problem.difficulty)}>
                {problem.difficulty}
              </Badge>
              <Badge variant="outline">{problem.topic}</Badge>
            </div>

            <h4 className="font-editorial text-xl font-bold leading-snug text-foreground">
              <a
                href={problem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
              >
                <span>{problem.title}</span>
                <ExternalLink className="h-4 w-4 shrink-0 opacity-50" />
              </a>
            </h4>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleSolved}
              className={`inline-flex h-8.5 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                solved
                  ? "border-[#1F6F54]/40 bg-[#1F6F54]/10 text-[#185842] dark:border-[#4CB38D]/40 dark:bg-[#4CB38D]/15 dark:text-[#8CD9BC]"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{solved ? "已打卡" : "标记已做"}</span>
            </button>

            <a
              href={problem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8.5 items-center gap-1 rounded-full border border-border bg-secondary/70 px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary"
            >
              <span>力扣原题</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Problem Statement (visible before expanding solution so user can think first) */}
        <p className="rounded-lg border border-border/80 bg-secondary/35 px-4 py-3 text-sm leading-[1.82] text-foreground/90 sm:text-[15px]">
          <span className="font-bold text-foreground">题意速览：</span>
          {problem.prompt}
        </p>

        {/* Spoiler-free UI SDK Accordion for Approach + Complexity + Java Code */}
        <Accordion className="rounded-lg border border-border bg-secondary/25 px-4">
          <AccordionItem value={`lc-${problem.number}`}>
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
                <span>展开最优解题思路 · 复杂度 · Java 参考代码</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3.5">
              <div className="flex flex-wrap gap-2">
                <Badge variant="indigo" className="font-mono">
                  时间 {problem.timeComplexity}
                </Badge>
                <Badge variant="sky" className="font-mono">
                  空间 {problem.spaceComplexity}
                </Badge>
              </div>

              <div className="rounded-md border-l-3 border-[#2B4C7E] bg-[#2B4C7E]/6 p-3.5 text-sm leading-[1.82] text-foreground/95 dark:border-[#6F94CC] dark:bg-[#6F94CC]/10">
                <span className="font-bold text-[#233E68] dark:text-[#A9C2E8]">
                  最优思路：
                </span>
                {problem.approach}
              </div>

              <div className="rounded-md border border-[#A6622B]/25 bg-[#A6622B]/6 p-3 text-sm leading-[1.78] text-foreground/90 dark:border-[#D99757]/30 dark:bg-[#D99757]/10">
                <span className="inline-flex items-center gap-1 font-bold text-[#8A4F20] dark:text-[#ECC091]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  边界与易错点：
                </span>
                {problem.pitfalls}
              </div>

              {problem.interviewTip && (
                <div className="rounded-md border border-primary/25 bg-accent/60 p-3 text-sm leading-[1.78] text-foreground/92">
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    面试官追问提示：
                  </span>
                  {problem.interviewTip}
                </div>
              )}

              <div className="overflow-hidden rounded-lg border border-border bg-[#1B1917] text-[#F2EFE9]">
                <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-xs">
                  <span className="font-mono text-[#B8B1A6]">
                    Java · Core Solution
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-sans text-[11px] font-medium text-[#F2EFE9] transition-colors hover:bg-white/15 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-[#4CB38D]" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        复制代码
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-[1.68]">
                  <code>{problem.javaSnippet}</code>
                </pre>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </article>
    </SpotlightCard>
  );
}

export function JavaKnowledgeCard({
  topic,
  mastered,
  onToggleMastered,
}: {
  topic: DailyJavaKnowledgeItem;
  mastered: boolean;
  onToggleMastered: () => void;
}) {
  return (
    <SpotlightCard
      className={
        mastered
          ? "border-[#1F6F54]/45 bg-card dark:border-[#4CB38D]/40"
          : "hover:border-foreground/25"
      }
    >
      <article className="space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={getDomainBadgeVariant(topic.domain)}>
                {topic.domain}
              </Badge>
              <Badge variant="outline">{topic.frequency}</Badge>
            </div>
            <h4 className="font-editorial text-xl font-bold leading-snug text-foreground">
              {topic.title}
            </h4>
          </div>

          <button
            type="button"
            onClick={onToggleMastered}
            className={`inline-flex h-8.5 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              mastered
                ? "border-[#1F6F54]/40 bg-[#1F6F54]/10 text-[#185842] dark:border-[#4CB38D]/40 dark:bg-[#4CB38D]/15 dark:text-[#8CD9BC]"
                : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
            }`}
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            <span>{mastered ? "已掌握" : "标记掌握"}</span>
          </button>
        </div>

        {/* Core Principle */}
        <p className="rounded-lg border-l-3 border-primary bg-accent/55 px-4 py-3 text-sm leading-[1.85] text-foreground/92 sm:text-[15px]">
          <span className="font-bold text-primary">核心原理：</span>
          {topic.corePrinciple}
        </p>

        {/* Key Takeaways */}
        <ul className="space-y-2 pl-1 text-sm leading-[1.82] text-foreground/88 sm:text-[15px]">
          {topic.keyPoints.map((pt, idx) => (
            <li key={`${topic.id}-pt-${idx}`} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/75" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        {/* Production Pitfall */}
        <div className="rounded-lg border border-[#A6622B]/25 bg-[#A6622B]/6 px-4 py-3 text-sm leading-[1.8] text-foreground/90 dark:border-[#D99757]/30 dark:bg-[#D99757]/10">
          <span className="inline-flex items-center gap-1 font-bold text-[#8A4F20] dark:text-[#ECC091]">
            <AlertTriangle className="h-3.5 w-3.5" />
            生产避坑：
          </span>
          {topic.pitfall}
        </div>

        {/* Interview Q&A Accordion */}
        {(topic.interviewQAs.length > 0 || topic.dailyFollowUp) && (
          <Accordion className="rounded-lg border border-border bg-secondary/25 px-4">
            <AccordionItem value={`java-qa-${topic.id}`}>
              <AccordionTrigger>
                <span className="inline-flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-primary" />
                  <span>
                    展开面试高频问答（{topic.interviewQAs.length} 问
                    {topic.dailyFollowUp ? " + 今日延伸" : ""}）
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-3.5">
                {topic.interviewQAs.map((qa, idx) => (
                  <div
                    key={`${topic.id}-qa-${idx}`}
                    className="space-y-1.5 rounded-lg border border-border/80 bg-card p-3.5"
                  >
                    <div className="text-sm font-bold text-foreground">
                      Q{idx + 1}：{qa.q}
                    </div>
                    <p className="text-sm leading-[1.82] text-foreground/85">
                      <span className="font-semibold text-primary">答：</span>
                      {qa.a}
                    </p>
                  </div>
                ))}
                {topic.dailyFollowUp && (
                  <div className="rounded-lg border border-primary/25 bg-accent/55 p-3.5 text-sm leading-[1.8] text-foreground/92">
                    <span className="inline-flex items-center gap-1 font-bold text-primary">
                      <Sparkles className="h-3.5 w-3.5" />
                      今日面试官延伸追问：
                    </span>
                    {topic.dailyFollowUp}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
          {topic.tags.map((tag) => (
            <Badge key={tag} variant="slate">
              #{tag}
            </Badge>
          ))}
        </div>
      </article>
    </SpotlightCard>
  );
}

export function StudyModuleSection({
  studyModule,
  onNavigate,
}: StudyModuleSectionProps) {
  const {
    solvedLeetCode,
    masteredJava,
    toggleLeetCodeSolved,
    toggleJavaMastered,
  } = useStudyProgress();

  const solvedCount = solvedLeetCode.size;

  return (
    <AnimatedContent>
      <section id="sec-study" className="scroll-mt-28 space-y-6">
        {/* Section Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              07 / DAILY PRACTICE &amp; JAVA
            </span>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
              力扣 Hot 100（每日 2 题）与 Java 核心知识
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="crimson" className="font-mono">
              {studyModule.dayLabel}
            </Badge>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("/study")}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary cursor-pointer"
              >
                <GraduationCap className="h-3.5 w-3.5 text-primary" />
                <span>浏览全部 100 题 &amp; 10 大专题库 →</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Local Progress Meter */}
        <div className="rounded-xl border border-border bg-card p-4 sm:px-5">
          <Meter
            value={solvedCount}
            min={0}
            max={studyModule.hot100Total}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <MeterLabel className="font-semibold text-foreground">
                个人力扣 Hot 100 刷题打卡进度（本地浏览器自动保存）
              </MeterLabel>
              <MeterValue className="font-mono font-bold text-primary">
                {() => `${solvedCount} / ${studyModule.hot100Total} 题`}
              </MeterValue>
            </div>
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
        </div>

        {/* Part A: Today's 2 LeetCode Hot 100 Problems */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg font-bold text-foreground sm:text-xl">
              一、力扣 Hot 100 · 今日 2 道算法题
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              先看题意思考，再展开参考思路与 Java 代码
            </span>
          </div>

          <div className="space-y-4">
            {studyModule.leetcode.map((problem) => (
              <LeetCodeCard
                key={problem.number}
                problem={problem}
                solved={solvedLeetCode.has(problem.number)}
                onToggleSolved={() => {
                  const added = toggleLeetCodeSolved(problem.number);
                  toast(
                    added
                      ? `已打卡 LC #${problem.number} ${problem.title}`
                      : `已取消打卡 LC #${problem.number}`
                  );
                }}
              />
            ))}
          </div>
        </div>

        {/* Part B: Today's 3 Java Backend Knowledge Topics */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-editorial text-lg font-bold text-foreground sm:text-xl">
              二、Java 后端开发核心知识（10 大专题每日轮播）
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              Spring Boot · Redis · Jenkins · MySQL · 索引 · MQ · Docker · Java基础 · 计网 · 操作系统
            </span>
          </div>

          <div className="space-y-4">
            {studyModule.javaTopics.map((topic) => (
              <JavaKnowledgeCard
                key={topic.id}
                topic={topic}
                mastered={masteredJava.has(topic.id)}
                onToggleMastered={() => {
                  const added = toggleJavaMastered(topic.id);
                  toast(
                    added
                      ? `已掌握「${topic.domain} · ${topic.title}」`
                      : `已取消掌握标记`
                  );
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </AnimatedContent>
  );
}
