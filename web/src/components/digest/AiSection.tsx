import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Cpu, ExternalLink, Lightbulb, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { VerifiedAiItem } from "@/types/digest";

export interface AiSectionProps {
  items: VerifiedAiItem[];
}

export function AiSection({ items }: AiSectionProps) {
  const [selectedSub, setSelectedSub] = useState("全部");

  const subCategories = useMemo(() => {
    const subs = [...new Set(items.map((i) => i.subCategory).filter(Boolean))] as string[];
    return subs.length > 1 ? ["全部", ...subs] : [];
  }, [items]);

  const displayed = useMemo(
    () =>
      selectedSub === "全部"
        ? items
        : items.filter((i) => i.subCategory === selectedSub),
    [items, selectedSub]
  );

  if (items.length === 0) return null;

  return (
    <section id="sec-ai" className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-3">
          <Cpu className="h-5 w-5 text-emerald-400" />
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            AI 前沿动态与论文
          </h2>
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-emerald-400">
          03 / AI FRONTIER · {items.length} SIGNALS
        </span>
      </div>

      {subCategories.length > 0 && (
        <SegmentedControl
          aria-label="AI 细分方向筛选"
          value={selectedSub}
          onValueChange={(val) => {
            if (val) setSelectedSub(val);
          }}
          className="flex-wrap"
        >
          <SegmentedControlIndicator followHover />
          {subCategories.map((sub) => (
            <SegmentedControlItem key={sub} value={sub}>
              {sub}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      )}

      <div className="space-y-5">
        {displayed.map((item, idx) => (
          <AnimatedContent key={item.itemId} delay={Math.min(idx * 0.04, 0.16)}>
            <SpotlightCard className="hover:border-emerald-400/45">
              <article className="space-y-4 p-6 sm:p-7">
                <div className="flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground">
                  <span className="font-mono font-bold text-emerald-400">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {item.subCategory && (
                    <Badge variant="emerald">
                      <Cpu className="h-3.5 w-3.5" />
                      {item.subCategory}
                    </Badge>
                  )}
                  <span className="font-medium">{item.source}</span>
                  {item.publishedAt && (
                    <>
                      <span className="text-border">·</span>
                      <span className="font-mono text-xs">{item.publishedAt.slice(0, 10)}</span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-foreground sm:text-2xl">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-2 transition-colors hover:text-primary"
                  >
                    <span>{item.title}</span>
                    <ExternalLink className="mt-1.5 h-4 w-4 shrink-0 opacity-55" />
                  </a>
                </h3>

                <p className="text-base leading-[1.85] text-foreground/88">
                  {item.summary}
                </p>

                {item.keyMetrics && item.keyMetrics.length > 0 && (
                  <div className="overflow-hidden rounded-xl border border-border bg-secondary/35">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-2/5 text-xs uppercase tracking-wider">
                            核心指标
                          </TableHead>
                          <TableHead className="text-xs uppercase tracking-wider">
                            说明 / 数据
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {item.keyMetrics.map((metric, mIdx) => (
                          <TableRow key={`${metric.label}-${mIdx}`}>
                            <TableCell className="text-sm font-semibold text-muted-foreground">
                              {metric.label}
                            </TableCell>
                            <TableCell className="text-sm font-medium text-foreground">
                              {metric.value}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {item.improvements && (
                  <div className="rounded-xl border border-border bg-secondary/45 px-4 py-3 text-sm leading-[1.8] text-foreground/90">
                    <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      关键改进：
                    </span>
                    {item.improvements}
                  </div>
                )}

                <div className="space-y-2.5 rounded-xl border-l-3 border-emerald-400 bg-emerald-500/10 p-4 text-sm leading-[1.8] text-foreground/95 sm:text-[15px]">
                  <div>
                    <span className="font-bold text-emerald-400">行业影响：</span>
                    {item.impact}
                  </div>
                  {item.devFocus && (
                    <div className="border-t border-emerald-400/20 pt-2.5 text-foreground/90">
                      <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                        <Lightbulb className="h-4 w-4 text-amber-400" />
                        开发者值得关注：
                      </span>
                      {item.devFocus}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="emerald">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-emerald-400 hover:underline"
                  >
                    阅读原文 →
                  </a>
                </div>
              </article>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
