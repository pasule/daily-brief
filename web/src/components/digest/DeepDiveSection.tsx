import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@ui-sdk/react/timeline";
import { ExternalLink, Layers, Milestone, Sparkles } from "lucide-react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import type { VerifiedDeepDive } from "@/types/digest";

export interface DeepDiveSectionProps {
  deepDive: VerifiedDeepDive;
}

export function DeepDiveSection({ deepDive }: DeepDiveSectionProps) {
  return (
    <AnimatedContent>
      <section id="sec-deep-dive" className="scroll-mt-28 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-2.5">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              06 / DEEP DIVE
            </span>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
              今日深度解读
            </h2>
          </div>
          <Badge variant="crimson">{deepDive.category}</Badge>
        </div>

        <SpotlightCard className="border-primary/25 bg-card">
          <div className="space-y-7 p-6 sm:p-8">
            <div className="border-b border-border pb-5">
              <h3 className="font-editorial text-2xl font-bold leading-snug text-foreground sm:text-[26px]">
                {deepDive.title}
              </h3>
              <p className="mt-3 text-base leading-[1.88] text-foreground/88 sm:text-[17px]">
                {deepDive.summary}
              </p>
            </div>

            {/* Native @ui-sdk/react/timeline with Arrow-Key Navigation */}
            {deepDive.timeline.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                    <Milestone className="h-4 w-4" />
                    事件演进脉络 · TIMELINE
                  </div>
                  <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                    支持 ↑↓ 方向键切换节点
                  </span>
                </div>

                <Timeline aria-label="事件演进时间线" className="space-y-0">
                  {deepDive.timeline.map((step, idx) => (
                    <TimelineItem
                      key={`${step.date}-${idx}`}
                      className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-4 pb-5 last:pb-0"
                    >
                      <div className="relative flex flex-col items-center">
                        <TimelineMarker className="mt-1.5 h-3.5 w-3.5 rounded-full border-2 border-primary bg-background shadow-[0_0_0_4px_var(--accent)]" />
                        {idx < deepDive.timeline.length - 1 && (
                          <TimelineConnector className="mt-1 w-0.5 flex-1 bg-border" />
                        )}
                      </div>
                      <div className="space-y-1 pb-1">
                        <TimelineTime className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                          {step.date}
                        </TimelineTime>
                        <TimelineTitle className="sr-only">
                          {step.date}
                        </TimelineTitle>
                        <TimelineDescription className="text-base leading-[1.82] text-foreground/90">
                          {step.event}
                        </TimelineDescription>
                      </div>
                    </TimelineItem>
                  ))}
                </Timeline>
              </div>
            )}

            {/* Multi-Angle Breakdown */}
            {deepDive.keyAngles.length > 0 && (
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground/85">
                  <Layers className="h-4 w-4 text-primary" />
                  多维拆解 · KEY ANGLES
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  {deepDive.keyAngles.map((item, idx) => (
                    <div
                      key={`${item.angle}-${idx}`}
                      className="rounded-lg border border-border bg-secondary/40 p-5"
                    >
                      <div className="font-editorial text-base font-bold text-primary">
                        {item.angle}
                      </div>
                      <p className="mt-2 text-sm leading-[1.8] text-foreground/88">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feature Conclusion */}
            <div className="rounded-lg border-l-3 border-primary bg-accent/65 p-5">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
                <Sparkles className="h-4 w-4" />
                深度结论 · TAKEAWAY
              </div>
              <p className="mt-2 text-base font-semibold leading-[1.82] text-foreground">
                {deepDive.takeaway}
              </p>
            </div>

            {deepDive.sourceUrl && (
              <div className="flex justify-end">
                <a
                  href={deepDive.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <span>延伸阅读（{deepDive.sourceName || "原始出处"}）</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </SpotlightCard>
      </section>
    </AnimatedContent>
  );
}
