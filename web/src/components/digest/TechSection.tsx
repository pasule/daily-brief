import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { ExternalLink, Terminal, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import type { VerifiedTechItem } from "@/types/digest";

export interface TechSectionProps {
  items: VerifiedTechItem[];
}

export function TechSection({ items }: TechSectionProps) {
  const [selectedSub, setSelectedSub] = useState("全部");

  const subCategories = useMemo(() => {
    const subs = [
      ...new Set(items.map((i) => i.subCategory).filter(Boolean)),
    ] as string[];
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
    <section id="sec-tech" className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-2.5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#246685] dark:text-[#5AA5C7]">
            04 / ENGINEERING
          </span>
          <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            技术资讯与工程生态
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length} ITEMS
        </span>
      </div>

      {subCategories.length > 0 && (
        <SegmentedControl
          aria-label="技术领域筛选"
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

      <div className="grid gap-5 md:grid-cols-2">
        {displayed.map((item, idx) => (
          <AnimatedContent key={item.itemId} delay={Math.min(idx * 0.05, 0.2)}>
            <SpotlightCard className="h-full hover:border-foreground/25">
              <div className="flex h-full flex-col justify-between space-y-4 p-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <Badge variant="sky">
                      <Wrench className="h-3.5 w-3.5" />
                      {item.subCategory || "工程动态"}
                    </Badge>
                    <span className="font-mono">{item.source}</span>
                  </div>

                  <h3 className="font-editorial text-lg font-bold leading-snug text-foreground sm:text-xl">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 transition-colors hover:text-primary"
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0 opacity-50" />
                    </a>
                  </h3>

                  <p className="text-[15px] leading-[1.82] text-foreground/88">
                    {item.summary}
                  </p>

                  <div className="space-y-2 rounded-lg border-l-3 border-[#246685] bg-[#246685]/6 p-3.5 text-sm leading-[1.8] text-foreground/95 dark:border-[#5AA5C7] dark:bg-[#5AA5C7]/10">
                    <div>
                      <span className="font-bold text-[#1D526B] dark:text-[#96CBE3]">
                        工程价值：
                      </span>
                      {item.impact}
                    </div>
                    {item.devFocus && (
                      <div className="border-t border-[#246685]/15 pt-2 dark:border-[#5AA5C7]/20">
                        <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                          <Terminal className="h-3.5 w-3.5 text-[#246685] dark:text-[#5AA5C7]" />
                          实践建议：
                        </span>
                        {item.devFocus}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="sky">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#1D526B] hover:underline dark:text-[#96CBE3]"
                  >
                    查看原文 →
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
