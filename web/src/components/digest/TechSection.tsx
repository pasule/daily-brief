import { ExternalLink, Terminal, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { VerifiedTechItem } from "@/types/digest";

export interface TechSectionProps {
  items: VerifiedTechItem[];
}

export function TechSection({ items }: TechSectionProps) {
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
    <section id="sec-tech" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-sky-500 pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            04 / TECH &amp; ENGINEERING
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            技术资讯与工程生态
          </h2>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">
          Java / 前端 / 数据库与云原生 / 工具链 · {items.length} 条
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
                  ? "bg-sky-600 text-white"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {displayed.map((item) => (
          <Card
            key={item.itemId}
            className="flex flex-col justify-between transition-colors hover:border-sky-300 dark:hover:border-sky-500/50"
          >
            <CardContent className="flex h-full flex-col justify-between space-y-3 p-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  {item.subCategory ? (
                    <Badge variant="sky">
                      <Wrench className="h-3 w-3" />
                      {item.subCategory}
                    </Badge>
                  ) : (
                    <Badge variant="sky">工程动态</Badge>
                  )}
                  <span>{item.source}</span>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-base font-extrabold leading-snug text-foreground hover:text-sky-600 dark:hover:text-sky-400"
                >
                  <span>{item.title}</span>
                  <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 opacity-60" />
                </a>

                <p className="text-sm leading-relaxed text-foreground/85">
                  {item.summary}
                </p>

                <div className="space-y-1.5 rounded-lg border-l-[3px] border-sky-500 bg-sky-50/70 p-3 text-xs leading-relaxed text-foreground/90 dark:bg-sky-500/10">
                  <div>
                    <span className="font-bold text-sky-700 dark:text-sky-300">
                      工程价值：
                    </span>
                    {item.impact}
                  </div>
                  {item.devFocus && (
                    <div className="border-t border-sky-200/70 pt-1.5 dark:border-sky-500/20">
                      <span className="inline-flex items-center gap-1 font-bold text-foreground">
                        <Terminal className="h-3 w-3 text-sky-500" />
                        实践建议：
                      </span>
                      {item.devFocus}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="sky">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-sky-700 hover:underline dark:text-sky-400"
                >
                  查看原文 →
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
