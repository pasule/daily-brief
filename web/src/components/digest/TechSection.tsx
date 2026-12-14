import { ExternalLink, Terminal, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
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
    <section id="sec-tech" className="scroll-mt-28 space-y-5">
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-2 pt-3.5 pb-1">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#246685] dark:text-[#5AA5C7]">
            SECTION 04 · TECH &amp; ENGINEERING
          </div>
          <h2 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            技术资讯与工程生态
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          BACKEND · WEB · CLOUD · {items.length} ITEMS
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

      <div className="grid gap-4 md:grid-cols-2">
        {displayed.map((item, idx) => (
          <AnimatedContent key={item.itemId} delay={Math.min(idx * 0.05, 0.2)}>
            <SpotlightCard className="h-full hover:border-[#246685]/40 dark:hover:border-[#5AA5C7]/40">
              <div className="flex h-full flex-col justify-between space-y-4 p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <Badge variant="sky">
                      <Wrench className="h-3 w-3" />
                      {item.subCategory || "工程动态"}
                    </Badge>
                    <span className="font-mono text-[11px]">{item.source}</span>
                  </div>

                  <h3 className="font-editorial text-[17px] font-bold leading-snug text-foreground">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 transition-colors hover:text-primary"
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 opacity-45" />
                    </a>
                  </h3>

                  <p className="text-sm leading-[1.78] text-foreground/85">
                    {item.summary}
                  </p>

                  <div className="space-y-1.5 border-l-2 border-[#246685] bg-secondary/30 py-2.5 pr-3 pl-3.5 text-xs leading-relaxed text-foreground/90 dark:border-[#5AA5C7]">
                    <div>
                      <span className="font-semibold text-[#246685] dark:text-[#7EC1DE]">
                        工程价值：
                      </span>
                      {item.impact}
                    </div>
                    {item.devFocus && (
                      <div className="border-t border-border/70 pt-1.5">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Terminal className="h-3 w-3 text-[#246685] dark:text-[#5AA5C7]" />
                          实践建议：
                        </span>
                        {item.devFocus}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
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
                    className="text-xs font-semibold text-[#246685] hover:underline dark:text-[#7EC1DE]"
                  >
                    查看原文 →
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </section>
  );
}
