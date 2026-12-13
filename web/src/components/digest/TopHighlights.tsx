import { ArrowUpRight, Compass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TopHighlight } from "@/types/digest";

export interface TopHighlightsProps {
  editorLead: string;
  topHighlights?: TopHighlight[];
}

export function TopHighlights({ editorLead, topHighlights }: TopHighlightsProps) {
  const accentClasses = [
    "border-l-indigo-500",
    "border-l-emerald-500",
    "border-l-amber-500",
  ];

  const badgeVariants = ["indigo", "emerald", "amber"] as const;

  return (
    <section id="sec-overview" className="scroll-mt-24 space-y-4">
      <div className="flex items-end justify-between border-b-2 border-indigo-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            01 / EXECUTIVE SUMMARY
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            今日总览与核心看点
          </h2>
        </div>
        <Compass className="hidden h-5 w-5 text-indigo-500 sm:block" />
      </div>

      <Card className="bg-card">
        <CardContent className="p-5">
          <div className="mb-1.5 text-xs font-bold tracking-wider text-muted-foreground">
            主编导语 · EDITOR&apos;S BRIEF
          </div>
          <p className="text-[15px] leading-relaxed text-foreground/90">
            {editorLead}
          </p>
        </CardContent>
      </Card>

      {topHighlights && topHighlights.length > 0 && (
        <div className="grid gap-3 md:grid-cols-3">
          {topHighlights.slice(0, 3).map((item, idx) => {
            const href = item.anchorId ? `#${item.anchorId}` : "#sec-github";
            return (
              <a
                key={`${item.title}-${idx}`}
                href={href}
                className={`group flex flex-col justify-between rounded-xl border border-border border-l-4 ${
                  accentClasses[idx % accentClasses.length]
                } bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/60`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      0{idx + 1}
                    </span>
                    <Badge variant={badgeVariants[idx % badgeVariants.length]}>
                      {item.category}
                    </Badge>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold leading-snug text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  <span>定位详情</span>
                  <ArrowUpRight className="h-3 w-3" />
                </div>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
