import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card";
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
import { formatCompactNumber } from "@/lib/utils";
import type { VerifiedGithubItem } from "@/types/digest";

export interface GithubSectionProps {
  items: VerifiedGithubItem[];
}

export function GithubSection({ items }: GithubSectionProps) {
  const [selectedLang, setSelectedLang] = useState<string>("全部");
  const [sortBy, setSortBy] = useState<
    "default" | "todayStars" | "stars" | "growth"
  >("default");

  const languages = useMemo(() => {
    const langs = [
      ...new Set(items.map((i) => i.language).filter(Boolean)),
    ] as string[];
    return ["全部", ...langs];
  }, [items]);

  const displayed = useMemo(() => {
    const filtered =
      selectedLang === "全部"
        ? items
        : items.filter((item) => item.language === selectedLang);

    if (sortBy === "todayStars") {
      return [...filtered].sort(
        (a, b) => (b.todayStars ?? 0) - (a.todayStars ?? 0)
      );
    }
    if (sortBy === "stars") {
      return [...filtered].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
    }
    if (sortBy === "growth") {
      return [...filtered].sort(
        (a, b) => (b.growthRate ?? 0) - (a.growthRate ?? 0)
      );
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
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-2.5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#2B4C7E] dark:text-[#6F94CC]">
            02 / OPEN SOURCE
          </span>
          <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            GitHub 热门开源项目
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length} REPOSITORIES
        </span>
      </div>

      {/* Filter & UI SDK SegmentedControl Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                selectedLang === lang
                  ? "bg-foreground text-background shadow-2xs"
                  : "border border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <SegmentedControl
          aria-label="项目排序方式"
          value={sortBy}
          onValueChange={(val) => {
            if (
              val === "default" ||
              val === "todayStars" ||
              val === "stars" ||
              val === "growth"
            ) {
              setSortBy(val);
            }
          }}
        >
          <SegmentedControlIndicator followHover />
          <SegmentedControlItem value="default">主编排序</SegmentedControlItem>
          <SegmentedControlItem value="todayStars">
            今日新增
          </SegmentedControlItem>
          <SegmentedControlItem value="stars">累计 Stars</SegmentedControlItem>
          <SegmentedControlItem value="growth">增长率</SegmentedControlItem>
        </SegmentedControl>
      </div>

      {/* Repo Cards */}
      <div className="space-y-5">
        {displayed.map((item, index) => {
          const hasDeepAnalysis = Boolean(
            item.useCases || item.devPerspective || item.whyTrending
          );
          const growthPercent =
            item.growthRate !== undefined && item.growthRate > 0
              ? Math.max(6, Math.min(100, Math.round((item.growthRate / maxGrowth) * 100)))
              : 0;

          return (
            <AnimatedContent
              key={item.itemId}
              delay={Math.min(index * 0.05, 0.2)}
            >
              <SpotlightCard className="hover:border-foreground/25">
                <div className="space-y-4 p-6 sm:p-7">
                  {/* Header with @ui-sdk/react/hover-card Preview */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[#2B4C7E] dark:text-[#6F94CC]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <HoverCard>
                          <HoverCardTrigger
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-editorial inline-flex items-center gap-2 text-xl font-bold tracking-tight text-foreground transition-colors hover:text-primary sm:text-2xl break-all"
                          >
                            <span>{item.name}</span>
                            <ExternalLink className="h-4 w-4 shrink-0 opacity-55" />
                          </HoverCardTrigger>
                          <HoverCardContent
                            side="top"
                            align="start"
                            className="w-80 space-y-2.5"
                          >
                            <div className="font-mono text-xs font-bold text-[#2B4C7E] dark:text-[#6F94CC]">
                              {item.name}
                            </div>
                            <p className="text-sm leading-relaxed text-foreground/90">
                              {item.tagline}
                            </p>
                            <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs text-muted-foreground">
                              {item.stars !== undefined && (
                                <span>
                                  ★ {item.stars.toLocaleString("en-US")}
                                </span>
                              )}
                              {item.forks !== undefined && (
                                <span>
                                  Forks {item.forks.toLocaleString("en-US")}
                                </span>
                              )}
                              {item.language && <span>{item.language}</span>}
                            </div>
                          </HoverCardContent>
                        </HoverCard>
                      </div>
                      <p className="mt-2 text-base font-medium text-foreground/85">
                        {item.tagline}
                      </p>
                    </div>

                    {(item.todayStars ?? 0) > 0 && (
                      <Badge
                        variant="emerald"
                        className="shrink-0 font-mono text-sm py-1 px-2.5"
                      >
                        <TrendingUp className="h-3.5 w-3.5" />+
                        {item.todayStars!.toLocaleString("en-US")} 今日
                      </Badge>
                    )}
                  </div>

                  {/* Metrics Strip + @ui-sdk/react/meter */}
                  <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 rounded-lg border border-border bg-secondary/40 p-4 sm:grid-cols-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Star className="h-3.5 w-3.5 shrink-0 text-[#A6622B] dark:text-[#D99757]" />
                        <span className="truncate">累计 Stars</span>
                      </div>
                      <div className="mt-1 font-mono text-lg font-bold text-foreground sm:text-xl">
                        {item.stars !== undefined
                          ? formatCompactNumber(item.stars)
                          : "—"}
                      </div>
                    </div>

                    <div className="min-w-0">
                      {item.growthRate !== undefined && item.growthRate > 0 ? (
                        <Meter
                          value={growthPercent}
                          min={0}
                          max={100}
                          className="w-full min-w-0 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <MeterLabel className="flex shrink-0 items-center gap-1 font-medium text-muted-foreground">
                              <TrendingUp className="h-3.5 w-3.5 shrink-0 text-[#1F6F54] dark:text-[#4CB38D]" />
                              <span>日增速</span>
                            </MeterLabel>
                            <MeterValue className="shrink-0 font-mono font-bold text-[#1F6F54] dark:text-[#4CB38D]">
                              {() => `${item.growthRate}%`}
                            </MeterValue>
                          </div>
                          <MeterTrack>
                            <MeterIndicator />
                          </MeterTrack>
                        </Meter>
                      ) : (
                        <>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <GitFork className="h-3.5 w-3.5 shrink-0 text-[#2B4C7E] dark:text-[#6F94CC]" />
                            <span className="truncate">Forks</span>
                          </div>
                          <div className="mt-1 font-mono text-lg font-bold text-foreground sm:text-xl">
                            {item.forks !== undefined
                              ? formatCompactNumber(item.forks)
                              : "—"}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Code2 className="h-3.5 w-3.5 shrink-0 text-[#246685] dark:text-[#5AA5C7]" />
                        <span className="truncate">主要语言</span>
                      </div>
                      <div className="mt-1 truncate text-base font-bold text-[#246685] dark:text-[#5AA5C7]">
                        {item.language || "多语言"}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Scale className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">开源协议 / 来源</span>
                      </div>
                      <div className="mt-1 truncate text-base font-semibold text-foreground/90">
                        {item.license || item.source}
                      </div>
                    </div>
                  </div>

                  {/* Overview */}
                  <p className="text-base leading-[1.85] text-foreground/88">
                    {item.highlights}
                  </p>

                  {/* Core Features */}
                  {item.coreFeatures && item.coreFeatures.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        核心能力
                      </span>
                      {item.coreFeatures.map((feat) => (
                        <span
                          key={feat}
                          className="rounded-sm border border-border bg-secondary/65 px-2.5 py-0.5 text-xs font-medium text-foreground/88"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* UI SDK Accordion for Deep Analysis */}
                  {hasDeepAnalysis && (
                    <Accordion
                      defaultValue={index === 0 ? ["deep-analysis"] : undefined}
                      className="rounded-lg border border-border bg-secondary/30 px-4"
                    >
                      <AccordionItem value="deep-analysis">
                        <AccordionTrigger>
                          深度拆解：适用场景 · 开发者视角 · 热度观察
                        </AccordionTrigger>
                        <AccordionContent className="space-y-3">
                          {item.useCases && (
                            <div className="leading-[1.82] text-foreground/88">
                              <span className="font-bold text-foreground">
                                适用场景：
                              </span>
                              {item.useCases}
                            </div>
                          )}
                          {item.devPerspective && (
                            <div className="rounded-md border-l-3 border-[#2B4C7E] bg-[#2B4C7E]/6 p-3.5 leading-[1.82] text-foreground/95 dark:border-[#6F94CC] dark:bg-[#6F94CC]/10">
                              <span className="font-bold text-[#233E68] dark:text-[#A9C2E8]">
                                开发者视角：
                              </span>
                              {item.devPerspective}
                            </div>
                          )}
                          {item.whyTrending && (
                            <div className="leading-[1.82] text-muted-foreground">
                              <span className="font-bold text-foreground/85">
                                热度成因：
                              </span>
                              {item.whyTrending}
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="indigo">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.releaseUrl && (
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="h-8 rounded-full px-3 text-xs"
                        >
                          <a
                            href={item.releaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Tag className="h-3.5 w-3.5" />
                            Releases
                          </a>
                        </Button>
                      )}
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full px-3.5 text-xs sm:text-sm"
                      >
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          查看仓库 →
                        </a>
                      </Button>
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
