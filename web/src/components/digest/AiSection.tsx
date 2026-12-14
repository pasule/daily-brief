import { Cpu, ExternalLink, Lightbulb, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedContent } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { VerifiedAiItem } from "@/types/digest";

export interface AiSectionProps {
  items: VerifiedAiItem[];
}

export function AiSection({ items }: AiSectionProps) {
  const [selectedSub, setSelectedSub] = useState("全部");

  const subCategories = useMemo(() => {
    const subs = [...new Set(items.map((i) => i.subCategory).filter(Boolean))] as string[];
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
    <section id="sec-ai" className="scroll-mt-28 space-y-5">
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-2 pt-3.5 pb-1">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F6F54] dark:text-[#4CB38D]">
            SECTION 03 · AI FRONTIER
          </div>
          <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            AI 前沿动态与论文
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {items.length} BRIEFINGS
        </span>
      </div>

      {subCategories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSub(sub)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                selectedSub === sub
                  ? "bg-foreground text-background"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Clean Broadsheet Article Stack inside single crisp paper plate */}
      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {displayed.map((item, idx) => (
          <AnimatedContent key={item.itemId} delay={Math.min(idx * 0.04, 0.16)}>
            <article className="space-y-3.5 p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono font-semibold text-foreground/40">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {item.subCategory && (
                  <Badge variant="emerald">
                    <Cpu className="h-3 w-3" />
                    {item.subCategory}
                  </Badge>
                )}
                <span>{item.source}</span>
                {item.publishedAt && (
                  <>
                    <span className="text-border">·</span>
                    <span className="font-mono">{item.publishedAt.slice(0, 10)}</span>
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

              <p className="text-sm leading-[1.85] text-foreground/85 sm:text-[15px]">
                {item.summary}
              </p>

              {/* Grounded Key Metrics Table */}
              {item.keyMetrics && item.keyMetrics.length > 0 && (
                <div className="overflow-hidden rounded-lg border border-border/80 bg-secondary/20">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-2/5 text-[11px] uppercase tracking-wider">
                          关键指标
                        </TableHead>
                        <TableHead className="text-[11px] uppercase tracking-wider">
                          说明 / 实测数据
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {item.keyMetrics.map((metric, mIdx) => (
                        <TableRow key={`${metric.label}-${mIdx}`}>
                          <TableCell className="py-2 text-xs font-semibold text-muted-foreground">
                            {metric.label}
                          </TableCell>
                          <TableCell className="py-2 text-xs font-medium text-foreground">
                            {metric.value}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {item.improvements && (
                <div className="rounded-lg border border-border/70 bg-secondary/35 px-3.5 py-2.5 text-xs leading-relaxed text-foreground/85 sm:text-[13.5px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-[#1F6F54] dark:text-[#4CB38D]" />
                    关键演进：
                  </span>
                  {item.improvements}
                </div>
              )}

              {/* Restrained Editorial Analysis Callout */}
              <div className="space-y-2 border-l-2 border-[#1F6F54] bg-secondary/30 py-3 pr-4 pl-4 text-xs leading-relaxed text-foreground/90 dark:border-[#4CB38D] sm:text-[13.5px]">
                <div>
                  <span className="font-semibold text-[#1F6F54] dark:text-[#66C7A3]">
                    行业研判：
                  </span>
                  {item.impact}
                </div>
                {item.devFocus && (
                  <div className="border-t border-border/70 pt-2 text-foreground/82">
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      <Lightbulb className="h-3.5 w-3.5 text-[#A6622B] dark:text-[#D99757]" />
                      开发者关注点：
                    </span>
                    {item.devFocus}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="emerald">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#1F6F54] hover:underline dark:text-[#66C7A3]"
                >
                  阅读原文 →
                </a>
              </div>
            </article>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
