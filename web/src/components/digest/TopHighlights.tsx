import { ArrowUpRight } from "lucide-react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import type { TopHighlight } from "@/types/digest";

export interface TopHighlightsProps {
  editorLead: string;
  topHighlights?: TopHighlight[];
}

export function TopHighlights({ topHighlights }: TopHighlightsProps) {
  if (!topHighlights || topHighlights.length === 0) return null;

  const badgeVariants = ["crimson", "indigo", "amber"] as const;

  return (
    <section id="sec-overview" className="scroll-mt-28 space-y-4">
      <div className="flex items-baseline justify-between border-b border-border pb-2.5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            01 / FRONT PAGE
          </span>
          <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            今日三大必读看点
          </h2>
        </div>
        <span className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:inline">
          EXECUTIVE HIGHLIGHTS
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {topHighlights.slice(0, 3).map((item, idx) => {
          const href = item.anchorId ? `#${item.anchorId}` : "#sec-github";
          return (
            <AnimatedContent key={`${item.title}-${idx}`} delay={idx * 0.07}>
              <a href={href} className="group block h-full">
                <SpotlightCard className="h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-foreground/25">
                  <div className="flex h-full flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-2xl font-bold leading-none text-foreground/22 transition-colors group-hover:text-primary">
                          0{idx + 1}
                        </span>
                        <Badge
                          variant={badgeVariants[idx % badgeVariants.length]}
                        >
                          {item.category}
                        </Badge>
                      </div>
                      <h3 className="font-editorial mt-3.5 text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.75] text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 border-t border-border/70 pt-3 text-xs font-semibold text-muted-foreground transition-colors group-hover:text-primary">
                      <span>定位正文详情</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
