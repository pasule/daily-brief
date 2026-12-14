import {
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquareQuote,
  Radar,
  Users,
} from "lucide-react";
import { AnimatedContent } from "@/components/reactbits";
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
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-2 pt-3.5 pb-1">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6622B] dark:text-[#D99757]">
            SECTION 05 · WORLD &amp; MACRO
          </div>
          <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            全球时事与科技政策
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          FACTS · PERSPECTIVES · ANALYSIS
        </span>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {items.map((item, idx) => {
          const hasExtraDetails = Boolean(item.background || item.followUp);
          return (
            <AnimatedContent key={item.itemId} delay={Math.min(idx * 0.04, 0.16)}>
              <article className="space-y-4 p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono font-semibold text-foreground/40">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {item.subCategory && (
                    <Badge variant="amber">
                      <Globe className="h-3 w-3" />
                      {item.subCategory}
                    </Badge>
                  )}
                  <span>{item.source}</span>
                  {item.locationTime && (
                    <>
                      <span className="text-border">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#A6622B] dark:text-[#D99757]" />
                        {item.locationTime}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-editorial text-lg font-bold leading-snug text-foreground sm:text-xl">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 transition-colors hover:text-primary"
                  >
                    <span>{item.title}</span>
                    <ExternalLink className="mt-1.5 h-3.5 w-3.5 shrink-0 opacity-45" />
                  </a>
                </h3>

                {item.stakeholders && item.stakeholders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium text-foreground/80">核心相关方：</span>
                    {item.stakeholders.map((actor) => (
                      <Badge key={actor} variant="slate">
                        {actor}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* FT-style Facts / Perspectives / Analysis Separation */}
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#1F6F54] dark:text-[#4CB38D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      已确认事实 · CONFIRMED FACTS
                    </div>
                    <p className="text-sm leading-[1.85] text-foreground/90 sm:text-[15px]">
                      {item.summary}
                    </p>
                  </div>

                  {item.perspectives && (
                    <div className="border-l-2 border-border pl-3.5 py-1 text-xs leading-relaxed text-muted-foreground sm:text-[13.5px]">
                      <div className="mb-0.5 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-foreground/75">
                        <MessageSquareQuote className="h-3.5 w-3.5" />
                        各方立场与回应
                      </div>
                      <p className="text-foreground/80">{item.perspectives}</p>
                    </div>
                  )}

                  <div className="border-l-2 border-[#A6622B] bg-secondary/35 py-3 pr-4 pl-4 dark:border-[#D99757]">
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#A6622B] dark:text-[#D99757]">
                      <Radar className="h-3.5 w-3.5" />
                      AI 潜在影响研判 · ANALYSIS
                    </div>
                    <p className="text-xs leading-relaxed text-foreground/88 sm:text-[13.5px]">
                      {item.impact}
                    </p>
                  </div>
                </div>

                {hasExtraDetails && (
                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-lg border border-border/80 bg-secondary/25 px-3.5"
                  >
                    <AccordionItem value="world-context">
                      <AccordionTrigger className="py-2.5 text-xs font-semibold text-foreground/85">
                        展开事件背景与后续关注节点
                      </AccordionTrigger>
                      <AccordionContent className="space-y-2 text-xs sm:text-[13.5px]">
                        {item.background && (
                          <div className="leading-relaxed text-foreground/85">
                            <span className="font-semibold text-foreground">事件背景：</span>
                            {item.background}
                          </div>
                        )}
                        {item.followUp && (
                          <div className="leading-relaxed text-muted-foreground">
                            <span className="font-semibold text-foreground/90">后续关注：</span>
                            {item.followUp}
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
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
                    className="text-xs font-semibold text-[#A6622B] hover:underline dark:text-[#D99757]"
                  >
                    查看原始报道 →
                  </a>
                </div>
              </article>
            </AnimatedContent>
          );
        })}
      </div>
    </section>
  );
}
