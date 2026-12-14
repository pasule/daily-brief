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
        <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-2 pt-3.5 pb-1">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              SECTION 06 · SPECIAL FEATURE
            </div>
            <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
              今日深度解读
            </h2>
          </div>
          <Badge variant="crimson">{deepDive.category}</Badge>
        </div>

        <SpotlightCard className="border-border bg-secondary/25">
          <div className="space-y-6 p-6 sm:p-8">
            <div className="border-b border-border pb-5">
              <h3 className="font-editorial text-xl font-bold leading-snug text-foreground sm:text-2xl">
                {deepDive.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-foreground/85 sm:text-[15.5px]">
                {deepDive.summary}
              </p>
            </div>

            {/* Vertical Editorial Timeline */}
            {deepDive.timeline.length > 0 && (
              <div className="space-y-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                  <Milestone className="h-4 w-4" />
                  事件演进脉络 · TIMELINE
                </div>
                <ol className="relative ml-2 space-y-4 border-l border-border pl-5">
                  {deepDive.timeline.map((step, idx) => (
                    <li key={`${step.date}-${idx}`} className="relative">
                      <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-primary bg-background" />
                      <div className="font-mono text-xs font-semibold text-primary">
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
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/80">
                  <Layers className="h-4 w-4 text-primary" />
                  多维拆解 · KEY ANGLES
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {deepDive.keyAngles.map((item, idx) => (
                    <div
                      key={`${item.angle}-${idx}`}
                      className="rounded-lg border border-border bg-card p-4"
                    >
                      <div className="font-editorial text-sm font-bold text-primary">
                        {item.angle}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-foreground/85 sm:text-[13px]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feature Conclusion */}
            <div className="border-l-2 border-primary bg-card p-4 sm:p-5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                深度结论 · TAKEAWAY
              </div>
              <p className="font-editorial mt-2 text-[15px] font-medium leading-relaxed text-foreground sm:text-base">
                {deepDive.takeaway}
              </p>
            </div>

            {deepDive.sourceUrl && (
              <div className="flex justify-end">
                <a
                  href={deepDive.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <span>延伸阅读（{deepDive.sourceName || "原始出处"}）</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </SpotlightCard>
      </section>
    </AnimatedContent>
  );
}
