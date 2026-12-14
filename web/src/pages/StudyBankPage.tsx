import { Input as UiInput } from "@ui-sdk/react/input";
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { BookOpenCheck, Code2, GraduationCap, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  JavaKnowledgeCard,
  LeetCodeCard,
} from "@/components/digest/StudyModuleSection";
import { BlurText, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/uisdk/TechToaster";
import { fetchStudyBank } from "@/lib/api";
import { useStudyProgress } from "@/lib/study-progress";
import type { SiteMeta, StudyBankResponse } from "@/types/digest";

export interface StudyBankPageProps {
  onNavigate: (path: string) => void;
  onSiteMetaLoaded?: (meta: SiteMeta) => void;
}

export function StudyBankPage({
  onNavigate,
  onSiteMetaLoaded,
}: StudyBankPageProps) {
  const [data, setData] = useState<StudyBankResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // LeetCode filters
  const [lcSearch, setLcSearch] = useState("");
  const [lcDiff, setLcDiff] = useState<"全部" | "简单" | "中等" | "困难">("全部");
  const [lcStatus, setLcStatus] = useState<"all" | "todo" | "done">("all");
  const [lcTopic, setLcTopic] = useState("全部");

  // Java filters
  const [javaSearch, setJavaSearch] = useState("");
  const [javaDomain, setJavaDomain] = useState("全部");

  const {
    solvedLeetCode,
    masteredJava,
    toggleLeetCodeSolved,
    toggleJavaMastered,
  } = useStudyProgress();

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchStudyBank(undefined, controller.signal)
      .then((res) => {
        setData(res);
        onSiteMetaLoaded?.(res.siteMeta);
        document.title = `力扣 Hot 100 & Java 核心知识库 · ${res.siteMeta.siteTitle}`;
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [onSiteMetaLoaded]);

  const filteredLeetCode = useMemo(() => {
    if (!data) return [];
    const q = lcSearch.trim().toLowerCase();
    return data.leetcode.filter((p) => {
      if (lcDiff !== "全部" && p.difficulty !== lcDiff) return false;
      if (lcTopic !== "全部" && p.topic !== lcTopic) return false;
      const isSolved = solvedLeetCode.has(p.number);
      if (lcStatus === "done" && !isSolved) return false;
      if (lcStatus === "todo" && isSolved) return false;
      if (q) {
        const hay = `${p.number} ${p.title} ${p.slug} ${p.topic} ${p.approach}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, lcDiff, lcTopic, lcStatus, lcSearch, solvedLeetCode]);

  const filteredJava = useMemo(() => {
    if (!data) return [];
    const q = javaSearch.trim().toLowerCase();
    return data.javaTopics.filter((item) => {
      if (javaDomain !== "全部" && item.domain !== javaDomain) return false;
      if (q) {
        const hay = `${item.domain} ${item.title} ${item.corePrinciple} ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data, javaDomain, javaSearch]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="mx-auto max-w-xl border-dashed">
        <CardContent className="space-y-4 p-10 text-center">
          <h1 className="font-editorial text-2xl font-bold text-foreground">
            加载题库与知识库失败
          </h1>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            className="rounded-full"
            onClick={() => onNavigate("/")}
          >
            返回今日头版
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5 pt-5">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
            PRACTICE DESK · LEETCODE HOT 100 &amp; JAVA BACKEND
          </div>
          <h1 className="font-editorial mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <BlurText text="力扣 Hot 100 与 Java 开发核心知识库" delay={32} />
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            每日随早报自动推送 2 道 Hot 100 算法题与 3 篇 Java 后端专题 · 支持本地进度打卡与按专题检索
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() => onNavigate("/")}
        >
          返回今日早报 →
        </Button>
      </div>

      {/* Dual Progress Meters */}
      <div className="grid gap-4 md:grid-cols-2">
        <SpotlightCard className="p-5">
          <Meter
            value={solvedLeetCode.size}
            min={0}
            max={data.leetcodeTotal}
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between text-sm">
              <MeterLabel className="inline-flex items-center gap-2 font-bold text-foreground">
                <Code2 className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
                力扣 Hot 100 打卡进度
              </MeterLabel>
              <MeterValue className="font-mono font-bold text-primary">
                {() => `${solvedLeetCode.size} / ${data.leetcodeTotal}`}
              </MeterValue>
            </div>
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>今日推送：</span>
            {data.today.leetcode.map((p) => (
              <Badge key={p.number} variant="indigo" className="font-mono">
                #{p.number} {p.title}
              </Badge>
            ))}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <Meter
            value={masteredJava.size}
            min={0}
            max={data.javaTopics.length}
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between text-sm">
              <MeterLabel className="inline-flex items-center gap-2 font-bold text-foreground">
                <BookOpenCheck className="h-4 w-4 text-[#1F6F54] dark:text-[#4CB38D]" />
                Java 10 大专题掌握进度
              </MeterLabel>
              <MeterValue className="font-mono font-bold text-primary">
                {() => `${masteredJava.size} / ${data.javaTopics.length}`}
              </MeterValue>
            </div>
            <MeterTrack>
              <MeterIndicator />
            </MeterTrack>
          </Meter>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span>今日专题：</span>
            {data.today.javaTopics.map((j) => (
              <Badge key={j.id} variant="crimson">
                {j.domain}
              </Badge>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Main @ui-sdk/react/tabs Switcher */}
      <Tabs defaultValue="leetcode">
        <TabsList ariaLabel="知识库切换">
          <TabsTrigger value="leetcode">
            <Code2 className="h-4 w-4" />
            力扣 Hot 100 全题库 ({data.leetcodeTotal})
          </TabsTrigger>
          <TabsTrigger value="java">
            <GraduationCap className="h-4 w-4" />
            Java 后端 10 大专题 ({data.javaTopics.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Full LeetCode Hot 100 */}
        <TabsContent value="leetcode" className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <UiInput
                type="search"
                value={lcSearch}
                onValueChange={setLcSearch}
                placeholder="搜题号、标题、算法关键词（如 146 / 树 / DP）…"
                className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <SegmentedControl
                aria-label="按难度筛选"
                value={lcDiff}
                onValueChange={(v) => {
                  if (v === "全部" || v === "简单" || v === "中等" || v === "困难") {
                    setLcDiff(v);
                  }
                }}
              >
                <SegmentedControlIndicator followHover />
                <SegmentedControlItem value="全部">全部难度</SegmentedControlItem>
                <SegmentedControlItem value="简单">简单</SegmentedControlItem>
                <SegmentedControlItem value="中等">中等</SegmentedControlItem>
                <SegmentedControlItem value="困难">困难</SegmentedControlItem>
              </SegmentedControl>

              <SegmentedControl
                aria-label="按打卡状态筛选"
                value={lcStatus}
                onValueChange={(v) => {
                  if (v === "all" || v === "todo" || v === "done") {
                    setLcStatus(v);
                  }
                }}
              >
                <SegmentedControlIndicator followHover />
                <SegmentedControlItem value="all">全部</SegmentedControlItem>
                <SegmentedControlItem value="todo">未打卡</SegmentedControlItem>
                <SegmentedControlItem value="done">已打卡</SegmentedControlItem>
              </SegmentedControl>
            </div>
          </div>

          {/* Topic Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["全部", ...data.leetcodeTopics].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setLcTopic(topic)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  lcTopic === topic
                    ? "bg-foreground text-background"
                    : "border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="text-xs font-mono text-muted-foreground">
            共匹配 {filteredLeetCode.length} / {data.leetcodeTotal} 道题
          </div>

          <div className="space-y-4">
            {filteredLeetCode.map((problem) => (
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
        </TabsContent>

        {/* Tab 2: Full 10-Domain Java Knowledge Bank */}
        <TabsContent value="java" className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-96">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <UiInput
                type="search"
                value={javaSearch}
                onValueChange={setJavaSearch}
                placeholder="搜关键词（如 MVCC / B+树 / Redisson / epoll / 线程池）…"
                className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            <span className="font-mono text-xs text-muted-foreground">
              共匹配 {filteredJava.length} / {data.javaTopics.length} 篇深度知识卡
            </span>
          </div>

          {/* 10 Domain Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["全部", ...data.javaDomains].map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setJavaDomain(domain)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  javaDomain === domain
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {domain}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredJava.map((topic) => (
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
