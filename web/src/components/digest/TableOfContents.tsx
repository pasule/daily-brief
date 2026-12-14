import { BookMarked, ListTree } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { DigestContent, DigestSummaryRow } from "@/types/digest";

export interface TableOfContentsProps {
  content: DigestContent;
  recent?: DigestSummaryRow[];
  totalIssues?: number;
  onNavigate: (path: string) => void;
}

export function TableOfContents({
  content,
  recent,
  totalIssues,
  onNavigate,
}: TableOfContentsProps) {
  const techCount = content.tech?.length ?? 0;

  const sections = useMemo(
    () =>
      [
        content.topHighlights && content.topHighlights.length > 0
          ? { id: "sec-overview", num: "01", label: "今日三大看点", count: null }
          : null,
        { id: "sec-dashboard", num: "··", label: "数据图解与趋势", count: null },
        content.github.length > 0
          ? { id: "sec-github", num: "02", label: "GitHub 热门项目", count: content.github.length }
          : null,
        content.ai.length > 0
          ? { id: "sec-ai", num: "03", label: "AI 前沿动态", count: content.ai.length }
          : null,
        techCount > 0
          ? { id: "sec-tech", num: "04", label: "技术资讯生态", count: techCount }
          : null,
        content.news.length > 0
          ? { id: "sec-news", num: "05", label: "全球时事要闻", count: content.news.length }
          : null,
        content.deepDive
          ? { id: "sec-deep-dive", num: "06", label: "今日深度解读", count: null }
          : null,
        { id: "sec-takeaway", num: "07", label: "主编洞察与来源", count: null },
      ].filter(Boolean) as Array<{
        id: string;
        num: string;
        label: string;
        count: number | null;
      }>,
    [content, techCount]
  );

  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? "sec-dashboard");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0.01 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      {/* Editorial Contents Index */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2 border-b border-border pb-2.5">
          <ListTree className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
            本期导览 · INDEX
          </span>
        </div>

        <nav className="space-y-0.5">
          {sections.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                className={cn(
                  "flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors",
                  isActive
                    ? "bg-accent font-semibold text-accent-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[10px] opacity-65">{sec.num}</span>
                  <span>{sec.label}</span>
                </span>
                {sec.count !== null && (
                  <span className="font-mono text-[10px] opacity-75">{sec.count}</span>
                )}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Recent Editions Rail */}
      {recent && recent.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
            <span className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
              <BookMarked className="h-3.5 w-3.5 text-primary" />
              近期刊次
            </span>
            {totalIssues !== undefined && (
              <span className="font-mono text-[11px] text-muted-foreground">
                共 {totalIssues} 期
              </span>
            )}
          </div>

          <div className="space-y-1">
            {recent.slice(0, 7).map((item, idx) => (
              <div key={item.digest_date}>
                <a
                  href={`/digest/${item.digest_date}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/digest/${item.digest_date}`);
                  }}
                  className="group block rounded-md px-2 py-2 transition-colors hover:bg-secondary/60"
                >
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-muted-foreground">
                    <span>{item.digest_date}</span>
                    <span>{item.item_count} 条</span>
                  </div>
                  <div className="font-editorial mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {item.headline}
                  </div>
                </a>
                {idx < Math.min(recent.length, 7) - 1 && <Separator className="my-0.5" />}
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full rounded-full text-xs"
            onClick={() => onNavigate("/archive")}
          >
            浏览全部往期归档 →
          </Button>
        </div>
      )}
    </aside>
  );
}
