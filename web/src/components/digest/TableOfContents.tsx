import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import { BookMarked, ListTree } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
        { id: "sec-dashboard", num: "··", label: "今日数据看板", count: null },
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
        content.studyModule
          ? {
              id: "sec-study",
              num: "07",
              label: "力扣与 Java 八股",
              count:
                content.studyModule.leetcode.length +
                content.studyModule.javaTopics.length,
            }
          : null,
        { id: "sec-takeaway", num: "08", label: "主编洞察与来源", count: null },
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
      { rootMargin: "-100px 0px -60% 0px", threshold: 0.01 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [sections]);

  return (
    <aside className="space-y-5 lg:sticky lg:top-28">
      {/* Live Scrollspy TOC */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center gap-2 border-b border-border pb-3">
          <ListTree className="h-4 w-4 text-primary" />
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
            本期导览 · INDEX
          </span>
        </div>

        <nav className="space-y-1">
          {sections.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-accent font-bold text-primary"
                    : "font-medium text-muted-foreground hover:bg-secondary/75 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs opacity-65">{sec.num}</span>
                  <span>{sec.label}</span>
                </span>
                {sec.count !== null && (
                  <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs font-semibold">
                    {sec.count}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Recent Editions with @ui-sdk/react/scroll-area + HoverCard Previews */}
      {recent && recent.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
            <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground">
              <BookMarked className="h-4 w-4 text-primary" />
              近期刊次
            </span>
            {totalIssues !== undefined && (
              <span className="font-mono text-xs text-muted-foreground">
                共 {totalIssues} 期
              </span>
            )}
          </div>

          <ScrollArea className="max-h-[340px]">
            <ScrollAreaViewport role="region" aria-label="近期刊次列表" className="max-h-[340px]">
              <ScrollAreaContent className="space-y-1 pr-2">
                {recent.slice(0, 8).map((item, idx) => (
                  <div key={item.digest_date}>
                    <HoverCard>
                      <HoverCardTrigger
                        href={`/digest/${item.digest_date}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/digest/${item.digest_date}`);
                        }}
                        className="group block rounded-lg px-2.5 py-2.5 transition-colors hover:bg-secondary/70"
                      >
                        <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                          <span className="text-primary">{item.digest_date}</span>
                          <span>{item.item_count} 条</span>
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                          {item.headline}
                        </div>
                      </HoverCardTrigger>
                      <HoverCardContent side="left" align="start" className="w-80 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-primary">
                            {item.digest_date}
                          </span>
                          <Badge variant="indigo" className="font-mono">
                            {item.item_count} 条精选
                          </Badge>
                        </div>
                        <div className="font-editorial text-base font-bold leading-snug text-foreground">
                          {item.headline}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.editor_lead}
                        </p>
                      </HoverCardContent>
                    </HoverCard>
                    {idx < Math.min(recent.length, 8) - 1 && <Separator className="my-0.5" />}
                  </div>
                ))}
              </ScrollAreaContent>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4 w-full rounded-full text-sm"
            onClick={() => onNavigate("/archive")}
          >
            浏览全部历史归档 →
          </Button>
        </div>
      )}
    </aside>
  );
}
