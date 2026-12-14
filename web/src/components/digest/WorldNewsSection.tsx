import {
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquareQuote,
  Radar,
  Users,
} from "lucide-react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { VerifiedWorldNewsItem } from "@/types/digest";

export interface WorldNewsSectionProps {
  items: VerifiedWorldNewsItem[];
}

export function WorldNewsSection({ items }: WorldNewsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section id="sec-news" className="scroll-mt-28 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-2.5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#A6622B] dark:text-[#D99757]">
            05 / WORLD &amp; MACRO
          </span>
          <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            全球时事与科技政策
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length} REPORTS
        </span>
      </div>

      <div className="space-y-5">
        {items.map((item, idx) => {
          const hasExtraDetails = Boolean(item.background || item.followUp);
          return (
            <AnimatedContent
              key={item.itemId}
              delay={Math.min(idx * 0.04, 0.16)}
            >
              <SpotlightCard className="hover:border-foreground/25">
                <article className="space-y-4 p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2.5 text-sm text-muted-foreground">
                    <span className="font-mono font-bold text-[#A6622B] dark:text-[#D99757]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {item.subCategory && (
                      <Badge variant="amber">
                        <Globe className="h-3.5 w-3.5" />
                        {item.subCategory}
                      </Badge>
                    )}
                    <span className="font-medium">{item.source}</span>
                    {item.locationTime && (
                      <>
                        <span className="text-border">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#A6622B] dark:text-[#D99757]" />
                          {item.locationTime}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-editorial text-xl font-bold leading-snug text-foreground sm:text-2xl">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-2 transition-colors hover:text-primary"
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="mt-1.5 h-4 w-4 shrink-0 opacity-50" />
                    </a>
                  </h3>

                  {item.stakeholders && item.stakeholders.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold text-foreground/85">
                        核心相关方：
                      </span>
                      {item.stakeholders.map((actor) => (
                        <Badge key={actor} variant="slate">
                          {actor}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Facts / Perspectives / Analysis */}
                  <div className="space-y-3">
                    <div className="rounded-lg border border-border bg-secondary/40 p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#1F6F54] dark:text-[#4CB38D]">
                        <CheckCircle2 className="h-4 w-4" />
                        已确认事实 · CONFIRMED FACTS
                      </div>
                      <p className="text-base leading-[1.85] text-foreground/92">
                        {item.summary}
                      </p>
                    </div>

                    {item.perspectives && (
                      <div className="rounded-lg border border-border bg-secondary/25 p-4">
                        <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#2B4C7E] dark:text-[#6F94CC]">
                          <MessageSquareQuote className="h-4 w-4" />
                          各方立场与回应 · PERSPECTIVES
                        </div>
                        <p className="text-[15px] leading-[1.8] text-foreground/85">
                          {item.perspectives}
                        </p>
                      </div>
                    )}

                    <div className="rounded-lg border-l-3 border-[#A6622B] bg-[#A6622B]/7 p-4 dark:border-[#D99757] dark:bg-[#D99757]/12">
                      <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#8A4F20] dark:text-[#ECC091]">
                        <Radar className="h-4 w-4" />
                        AI 潜在影响研判 · ANALYSIS
                      </div>
                      <p className="text-[15px] leading-[1.82] text-foreground/95">
                        {item.impact}
                      </p>
                    </div>
                  </div>

                  {hasExtraDetails && (
                    <Accordion className="rounded-lg border border-border bg-secondary/30 px-4">
                      <AccordionItem value="world-context">
                        <AccordionTrigger>
                          展开事件背景与后续关注节点
                        </AccordionTrigger>
                        <AccordionContent className="space-y-2.5">
                          {item.background && (
                            <div className="leading-[1.82] text-foreground/88">
                              <span className="font-bold text-foreground">
                                事件背景：
                              </span>
                              {item.background}
                            </div>
                          )}
                          {item.followUp && (
                            <div className="leading-[1.82] text-muted-foreground">
                              <span className="font-bold text-foreground/90">
                                后续关注：
                              </span>
                              {item.followUp}
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="amber">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#8A4F20] hover:underline dark:text-[#ECC091]"
                    >
                      查看原始报道 →
                    </a>
                  </div>
                </article>
              </SpotlightCard>
            </AnimatedContent>
          );
        })}
      </div>
    </section>
  );
}
