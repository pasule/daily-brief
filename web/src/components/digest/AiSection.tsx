import { Cpu, ExternalLink, Lightbulb, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
    <section id="sec-ai" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-emerald-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            03 / AI FRONTIER
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            AI 前沿动态与论文
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          {items.length} 条精选
        </span>
      </div>

      {subCategories.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSub(sub)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                selectedSub === sub
                  ? "bg-emerald-600 text-white"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {displayed.map((item) => (
          <Card
            key={item.itemId}
            className="transition-colors hover:border-emerald-300 dark:hover:border-emerald-500/50"
          >
            <CardContent className="space-y-3.5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {item.subCategory && (
                  <Badge variant="emerald">
                    <Cpu className="h-3 w-3" />
                    {item.subCategory}
                  </Badge>
                )}
                <span>来源：{item.source}</span>
                {item.publishedAt && (
                  <>
                    <span>·</span>
                    <span className="font-mono">{item.publishedAt.slice(0, 10)}</span>
                  </>
                )}
              </div>

              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 text-base font-extrabold leading-snug text-foreground hover:text-emerald-600 dark:hover:text-emerald-400 sm:text-lg"
              >
                <span>{item.title}</span>
                <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 opacity-60" />
              </a>

              <p className="text-sm leading-relaxed text-foreground/85">
                {item.summary}
              </p>

              {/* Structured Key Metrics Table (if grounded data exists) */}
              {item.keyMetrics && item.keyMetrics.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-foreground">核心参数与关键指标</div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-2/5">指标项</TableHead>
                        <TableHead>说明 / 数据</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {item.keyMetrics.map((metric, idx) => (
                        <TableRow key={`${metric.label}-${idx}`}>
                          <TableCell className="font-semibold text-muted-foreground">
                            {metric.label}
                          </TableCell>
                          <TableCell className="font-medium text-foreground">
                            {metric.value}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {item.improvements && (
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs leading-relaxed text-foreground/85 sm:text-sm">
                  <span className="inline-flex items-center gap-1 font-bold text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    相比上代 / 同类的改进：
                  </span>
                  {item.improvements}
                </div>
              )}

              <div className="space-y-2 rounded-lg border-l-[3px] border-emerald-500 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-foreground/90 dark:bg-emerald-500/10 sm:text-sm">
                <div>
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    行业影响：
                  </span>
                  {item.impact}
                </div>
                {item.devFocus && (
                  <div className="border-t border-emerald-200/70 pt-2 dark:border-emerald-500/20">
                    <span className="inline-flex items-center gap-1 font-bold text-foreground">
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                      开发者值得关注：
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
                  className="text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  阅读原文 →
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
