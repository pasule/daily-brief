import { ExternalLink, Layers, Milestone, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { VerifiedDeepDive } from "@/types/digest";

export interface DeepDiveSectionProps {
  deepDive: VerifiedDeepDive;
}

export function DeepDiveSection({ deepDive }: DeepDiveSectionProps) {
  return (
    <section id="sec-deep-dive" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-indigo-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            06 / DEEP DIVE
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            今日深度解读
          </h2>
        </div>
        <Badge variant="indigo">{deepDive.category}</Badge>
      </div>

      <Card className="overflow-hidden border-indigo-200/80 dark:border-indigo-500/30">
        <CardContent className="space-y-6 p-5 sm:p-7">
          <div>
            <h3 className="text-lg font-extrabold leading-snug text-foreground sm:text-xl">
              {deepDive.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-foreground/85 sm:text-[15px]">
              {deepDive.summary}
            </p>
          </div>

          {/* Vertical Event Timeline */}
          {deepDive.timeline.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Milestone className="h-4 w-4" />
                事件发展时间线 · TIMELINE
              </div>
              <ol className="relative ml-2 space-y-4 border-l-2 border-indigo-200 pl-5 dark:border-indigo-500/40">
                {deepDive.timeline.map((step, idx) => (
                  <li key={`${step.date}-${idx}`} className="relative">
                    <span className="absolute -left-[27px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-indigo-500 bg-card" />
                    <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {step.date}
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-foreground/85">
                      {step.event}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Multi-Angle Breakdown */}
          {deepDive.keyAngles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-foreground">
                <Layers className="h-4 w-4 text-indigo-500" />
                多维度拆解
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {deepDive.keyAngles.map((item, idx) => (
                  <div
                    key={`${item.angle}-${idx}`}
                    className="rounded-xl border border-border bg-muted/40 p-4"
                  >
                    <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                      {item.angle}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-foreground/85 sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Takeaway Callout */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-500/30 dark:bg-indigo-500/10">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              深度结论
            </div>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-foreground">
              {deepDive.takeaway}
            </p>
          </div>

          {deepDive.sourceUrl && (
            <div className="flex justify-end">
              <a
                href={deepDive.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>延伸阅读（{deepDive.sourceName || "原始出处"}）</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
