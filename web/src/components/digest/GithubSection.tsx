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
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <section id="sec-github" className="scroll-mt-28 space-y-5">
      {/* Double-rule editorial section masthead */}
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-2 pt-3.5 pb-1">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2B4C7E] dark:text-[#6F94CC]">
            SECTION 02 · OPEN SOURCE
          </div>
          <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            GitHub 热门开源项目
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length} PROJECTS CURATED
        </span>
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedLang === lang
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-md border border-border bg-secondary/55 p-0.5 text-xs">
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
              className={`rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                sortBy === opt.key
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Repo Cards */}
      <div className="space-y-4">
        {displayed.map((item, index) => {
          const hasDeepAnalysis = Boolean(
            item.useCases || item.devPerspective || item.whyTrending
          );
          return (
            <AnimatedContent key={item.itemId} delay={Math.min(index * 0.05, 0.2)}>
              <SpotlightCard className="hover:border-[#2B4C7E]/40 dark:hover:border-[#6F94CC]/40">
                <div className="space-y-4 p-5 sm:p-6">
                  {/* Title & Surge Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-editorial inline-flex items-center gap-1.5 text-lg font-bold tracking-tight text-foreground transition-colors hover:text-primary sm:text-xl break-all"
                        >
                          <span>{item.name}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-50" />
                        </a>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-foreground/85">
                        {item.tagline}
                      </p>
                    </div>

                    {(item.todayStars ?? 0) > 0 && (
                      <Badge variant="emerald" className="shrink-0 font-mono text-xs py-0.5 px-2.5">
                        <TrendingUp className="h-3 w-3" />+{item.todayStars!.toLocaleString("en-US")}{" "}
                        今日
                      </Badge>
                    )}
                  </div>

                  {/* Clean Editorial Telemetry Strip */}
                  <div className="grid grid-cols-2 divide-x divide-border rounded-lg border border-border/80 bg-secondary/35 sm:grid-cols-4">
                    <div className="px-3.5 py-2.5">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Star className="h-3 w-3 text-[#A6622B] dark:text-[#D99757]" />
                        累计 Stars
                      </div>
                      <div className="mt-0.5 font-mono text-base font-bold text-foreground">
                        {item.stars !== undefined ? formatCompactNumber(item.stars) : "—"}
                      </div>
                    </div>

                    <div className="px-3.5 py-2.5">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        {item.growthRate !== undefined && item.growthRate > 0 ? (
                          <>
                            <TrendingUp className="h-3 w-3 text-[#1F6F54] dark:text-[#4CB38D]" />
                            日增长率
                          </>
                        ) : (
                          <>
                            <GitFork className="h-3 w-3 text-[#2B4C7E] dark:text-[#6F94CC]" />
                            Forks
                          </>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-base font-bold text-[#1F6F54] dark:text-[#4CB38D]">
                        {item.growthRate !== undefined && item.growthRate > 0
                          ? `${item.growthRate}%`
                          : item.forks !== undefined
                            ? formatCompactNumber(item.forks)
                            : "—"}
                      </div>
                      {item.growthRate !== undefined && item.growthRate > 0 && (
                        <Progress
                          value={(item.growthRate / maxGrowth) * 100}
                          className="mt-1.5 h-1"
                          indicatorClassName="bg-[#1F6F54] dark:bg-[#4CB38D]"
                        />
                      )}
                    </div>

                    <div className="border-t border-border px-3.5 py-2.5 sm:border-t-0">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Code2 className="h-3 w-3 text-[#2B4C7E] dark:text-[#6F94CC]" />
                        语言
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-foreground">
                        {item.language || "多语言"}
                      </div>
                    </div>

                    <div className="border-t border-border px-3.5 py-2.5 sm:border-t-0">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Scale className="h-3 w-3 text-muted-foreground" />
                        协议 / 来源
                      </div>
                      <div className="mt-0.5 truncate text-sm font-semibold text-foreground/90">
                        {item.license || item.source}
                      </div>
                    </div>
                  </div>

                  {/* Overview Prose */}
                  <p className="text-sm leading-[1.8] text-foreground/85">
                    {item.highlights}
                  </p>

                  {/* Core Features */}
                  {item.coreFeatures && item.coreFeatures.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        核心特性
                      </span>
                      {item.coreFeatures.map((feat) => (
                        <span
                          key={feat}
                          className="rounded-sm border border-border bg-secondary/50 px-2 py-0.5 text-xs text-foreground/85"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Collapsible Editorial Deep Breakdown (first project expanded by default for rhythm) */}
                  {hasDeepAnalysis && (
                    <Accordion
                      type="single"
                      collapsible
                      defaultValue={index === 0 ? "deep-analysis" : undefined}
                      className="rounded-lg border border-border/80 bg-secondary/25 px-3.5"
                    >
                      <AccordionItem value="deep-analysis">
                        <AccordionTrigger className="py-2.5 text-xs font-semibold text-foreground/90">
                          展开编辑部拆解：适用场景 · 开发者视角 · 热度成因
                        </AccordionTrigger>
                        <AccordionContent className="space-y-3 text-xs sm:text-[13.5px]">
                          {item.useCases && (
                            <div className="leading-relaxed text-foreground/85">
                              <span className="font-semibold text-foreground">适用场景：</span>
                              {item.useCases}
                            </div>
                          )}
                          {item.devPerspective && (
                            <div className="border-l-2 border-[#2B4C7E] bg-card/80 py-2.5 pr-3 pl-3.5 leading-relaxed text-foreground/90 dark:border-[#6F94CC]">
                              <span className="font-semibold text-[#2B4C7E] dark:text-[#8FB0E0]">
                                开发者视角：
                              </span>
                              {item.devPerspective}
                            </div>
                          )}
                          {item.whyTrending && (
                            <div className="leading-relaxed text-muted-foreground">
                              <span className="font-semibold text-foreground/80">热度观察：</span>
                              {item.whyTrending}
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="indigo">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.releaseUrl && (
                        <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs">
                          <a href={item.releaseUrl} target="_blank" rel="noopener noreferrer">
                            <Tag className="h-3 w-3" />
                            Releases
                          </a>
                        </Button>
                      )}
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#2B4C7E] hover:underline dark:text-[#8FB0E0]"
                      >
                        查看仓库 →
                      </a>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          );
        })}
      </div>
    </section>
  );
}
