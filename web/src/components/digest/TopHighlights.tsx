import { ArrowUpRight, Zap } from "lucide-react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import type { TopHighlight } from "@/types/digest";

export interface TopHighlightsProps {
  editorLead: string;
  topHighlights?: TopHighlight[];
}

export function TopHighlights({ topHighlights }: TopHighlightsProps) {
  if (!topHighlights || topHighlights.length === 0) return null;

  const badgeVariants = ["crimson", "indigo", "emerald"] as const;

  return (
    <section id="sec-overview" className="scroll-mt-28 space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-3">
          <Zap className="h-5 w-5 text-primary" />
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            今日三大核心信号
          </h2>
        </div>
        <span className="hidden font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground sm:inline">
          01 / KEY SIGNALS
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {topHighlights.slice(0, 3).map((item, idx) => {
          const href = item.anchorId ? `#${item.anchorId}` : "#sec-github";
          return (
            <AnimatedContent key={`${item.title}-${idx}`} delay={idx * 0.07}>
              <a href={href} className="group block h-full">
                <SpotlightCard className="h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/50">
                  <div className="flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xl font-bold text-primary/70 transition-colors group-hover:text-primary">
                          0{idx + 1}
                        </span>
                        <Badge variant={badgeVariants[idx % badgeVariants.length]}>
                          {item.category}
                        </Badge>
                      </div>
                      <h3 className="font-display mt-3.5 text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.75] text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs font-semibold text-primary">
                      <span>定位详细分析</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </SpotlightCard>
              </a>
            </AnimatedContent>
          );
        })}
      </div>
    </section>
  );
}
