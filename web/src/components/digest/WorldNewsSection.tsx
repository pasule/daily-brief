import {
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquareQuote,
  Radar,
  Users,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { VerifiedWorldNewsItem } from "@/types/digest";

export interface WorldNewsSectionProps {
  items: VerifiedWorldNewsItem[];
}

export function WorldNewsSection({ items }: WorldNewsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section id="sec-news" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-amber-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            05 / WORLD &amp; MACRO
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            全球时事与科技政策
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          已确认事实 · 各方立场 · AI 分析清晰分离
        </span>
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const hasExtraDetails = Boolean(item.background || item.followUp);
          return (
            <Card
              key={item.itemId}
              className="transition-colors hover:border-amber-300 dark:hover:border-amber-500/50"
            >
              <CardContent className="space-y-3.5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {item.subCategory && (
                    <Badge variant="amber">
                      <Globe className="h-3 w-3" />
                      {item.subCategory}
                    </Badge>
                  )}
                  <span>来源：{item.source}</span>
                  {item.locationTime && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-amber-500" />
                      {item.locationTime}
                    </span>
                  )}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-base font-extrabold leading-snug text-foreground hover:text-amber-600 dark:hover:text-amber-400 sm:text-lg"
                >
                  <span>{item.title}</span>
                  <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 opacity-60" />
                </a>

                {item.stakeholders && item.stakeholders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-semibold text-foreground/80">相关方：</span>
                    {item.stakeholders.map((actor) => (
                      <Badge key={actor} variant="slate">
                        {actor}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Structured separation: Facts vs Perspectives vs AI Analysis */}
                <div className="space-y-2.5">
                  <div className="rounded-lg border border-border bg-card p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      已确认事实 · CONFIRMED FACTS
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {item.summary}
                    </p>
                  </div>

                  {item.perspectives && (
                    <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                        <MessageSquareQuote className="h-3.5 w-3.5 text-indigo-500" />
                        各方立场与回应 · PERSPECTIVES
                      </div>
                      <p className="text-xs leading-relaxed text-foreground/85 sm:text-sm">
                        {item.perspectives}
                      </p>
                    </div>
                  )}

                  <div className="rounded-lg border-l-[3px] border-amber-500 bg-amber-50/75 p-3.5 dark:bg-amber-500/10">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                      <Radar className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      AI 潜在影响分析 · ANALYSIS
                    </div>
                    <p className="text-xs leading-relaxed text-foreground/90 sm:text-sm">
                      {item.impact}
                    </p>
                  </div>
                </div>

                {hasExtraDetails && (
                  <Accordion
                    type="single"
                    collapsible
                    className="rounded-xl border border-border/80 bg-muted/25 px-3.5"
                  >
                    <AccordionItem value="world-context">
                      <AccordionTrigger>展开事件背景与后续关注节点</AccordionTrigger>
                      <AccordionContent className="space-y-2 text-xs sm:text-sm">
                        {item.background && (
                          <div className="leading-relaxed text-foreground/85">
                            <span className="font-bold text-foreground">事件背景：</span>
                            {item.background}
                          </div>
                        )}
                        {item.followUp && (
                          <div className="leading-relaxed text-muted-foreground">
                            <span className="font-bold text-foreground/90">后续关注：</span>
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
                    className="text-xs font-bold text-amber-700 hover:underline dark:text-amber-400"
                  >
                    查看原始报道 →
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
