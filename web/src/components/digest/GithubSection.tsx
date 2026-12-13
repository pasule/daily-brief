import {
  Code2,
  ExternalLink,
  GitFork,
  Scale,
  Star,
  Tag,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCompactNumber } from "@/lib/utils";
import type { VerifiedGithubItem } from "@/types/digest";

export interface GithubSectionProps {
  items: VerifiedGithubItem[];
}

export function GithubSection({ items }: GithubSectionProps) {
  const [selectedLang, setSelectedLang] = useState<string>("全部");
  const [sortBy, setSortBy] = useState<"default" | "todayStars" | "stars" | "growth">(
    "default"
  );

  const languages = useMemo(() => {
    const langs = [...new Set(items.map((i) => i.language).filter(Boolean))] as string[];
    return ["全部", ...langs];
  }, [items]);

  const displayed = useMemo(() => {
    const filtered =
      selectedLang === "全部"
        ? items
        : items.filter((item) => item.language === selectedLang);

    if (sortBy === "todayStars") {
      return [...filtered].sort((a, b) => (b.todayStars ?? 0) - (a.todayStars ?? 0));
    }
    if (sortBy === "stars") {
      return [...filtered].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
    }
    if (sortBy === "growth") {
      return [...filtered].sort((a, b) => (b.growthRate ?? 0) - (a.growthRate ?? 0));
    }
    return filtered;
  }, [items, selectedLang, sortBy]);

  const maxGrowth = useMemo(
    () => Math.max(5, ...items.map((i) => i.growthRate ?? 0)),
    [items]
  );

  if (items.length === 0) return null;

  return (
    <section id="sec-github" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-indigo-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            02 / OPEN SOURCE
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            GitHub 热门项目
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {items.length} 个精选项目
        </span>
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                selectedLang === lang
                  ? "bg-indigo-600 text-white"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5 text-xs">
          {(
            [
              { key: "default", label: "主编排序" },
              { key: "todayStars", label: "今日新增" },
              { key: "stars", label: "累计 Stars" },
              { key: "growth", label: "增长率" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setSortBy(opt.key)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                sortBy === opt.key
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Repo Cards */}
      <div className="space-y-4">
        {displayed.map((item) => {
          const hasDeepAnalysis = Boolean(
            item.useCases || item.devPerspective || item.whyTrending
          );
          return (
            <Card
              key={item.itemId}
              className="overflow-hidden transition-colors hover:border-indigo-300 dark:hover:border-indigo-500/50"
            >
              <CardContent className="space-y-4 p-5 sm:p-6">
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-foreground hover:text-indigo-600 dark:hover:text-indigo-400 break-all"
                    >
                      <span>{item.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </a>
                    <p className="mt-1 text-sm font-semibold text-foreground/85">
                      {item.tagline}
                    </p>
                  </div>

                  {item.todayStars !== undefined && (
                    <Badge variant="emerald" className="shrink-0 font-mono text-xs">
                      <TrendingUp className="h-3 w-3" />+{item.todayStars.toLocaleString("en-US")}{" "}
                      今日
                    </Badge>
                  )}
                </div>

                {/* Metric Grid */}
                <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-4">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Star className="h-3 w-3 text-amber-500" />
                      累计 Stars
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-extrabold text-foreground">
                      {item.stars !== undefined ? formatCompactNumber(item.stars) : "—"}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      {item.growthRate !== undefined ? (
                        <>
                          <TrendingUp className="h-3 w-3 text-emerald-500" />
                          今日增长率
                        </>
                      ) : (
                        <>
                          <GitFork className="h-3 w-3 text-indigo-500" />
                          Forks
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                      {item.growthRate !== undefined
                        ? `${item.growthRate}%`
                        : item.forks !== undefined
                          ? formatCompactNumber(item.forks)
                          : "—"}
                    </div>
                    {item.growthRate !== undefined && (
                      <Progress
                        value={(item.growthRate / maxGrowth) * 100}
                        className="mt-1.5 h-1.5"
                        indicatorClassName="bg-emerald-500"
                      />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Code2 className="h-3 w-3 text-indigo-500" />
                      开发语言
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {item.language || "多语言"}
                    </div>
                    {item.forks !== undefined && item.growthRate !== undefined && (
                      <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        Forks {formatCompactNumber(item.forks)}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Scale className="h-3 w-3 text-slate-500" />
                      开源协议
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-foreground/90">
                      {item.license || "详见仓库"}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {item.source}
                    </div>
                  </div>
                </div>

                {/* Project Overview */}
                <div className="text-sm leading-relaxed text-foreground/85">
                  <span className="font-bold text-foreground">项目简介：</span>
                  {item.highlights}
                </div>

                {/* Core Features */}
                {item.coreFeatures && item.coreFeatures.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-foreground">核心功能</div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.coreFeatures.map((feat) => (
                        <span
                          key={feat}
                          className="rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground/90"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Collapsible Deep Analysis Accordion */}
                {hasDeepAnalysis && (
                  <Accordion
                    type="single"
                    collapsible
                    defaultValue="deep-analysis"
                    className="rounded-xl border border-border/80 bg-muted/30 px-3.5"
                  >
                    <AccordionItem value="deep-analysis">
                      <AccordionTrigger>
                        深度拆解：适用场景 · 开发者视角 · 热度观察
                      </AccordionTrigger>
                      <AccordionContent className="space-y-2.5 text-xs sm:text-sm">
                        {item.useCases && (
                          <div className="leading-relaxed text-foreground/85">
                            <span className="font-bold text-foreground">适用场景：</span>
                            {item.useCases}
                          </div>
                        )}
                        {item.devPerspective && (
                          <div className="rounded-lg border-l-[3px] border-indigo-500 bg-indigo-50/70 p-3 leading-relaxed text-foreground/90 dark:bg-indigo-500/10">
                            <span className="font-bold text-indigo-700 dark:text-indigo-300">
                              开发者视角：
                            </span>
                            {item.devPerspective}
                          </div>
                        )}
                        {item.whyTrending && (
                          <div className="leading-relaxed text-muted-foreground">
                            <span className="font-bold text-foreground/80">热度观察：</span>
                            {item.whyTrending}
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}

                {/* Footer Tags & Action Links */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="indigo">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.releaseUrl && (
                      <Button asChild variant="ghost" size="sm" className="h-7 px-2.5 text-xs">
                        <a href={item.releaseUrl} target="_blank" rel="noopener noreferrer">
                          <Tag className="h-3 w-3" />
                          Releases
                        </a>
                      </Button>
                    )}
                    <Button asChild variant="outline" size="sm" className="h-7 px-3 text-xs">
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        查看 GitHub 仓库 →
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
