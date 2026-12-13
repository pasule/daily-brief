import { BookMarked, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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

  const sections = [
    { id: "sec-overview", label: "01 今日总览与看点", count: null },
    { id: "sec-dashboard", label: "数据看板与趋势", count: null },
    content.github.length > 0
      ? { id: "sec-github", label: "02 GitHub 热门项目", count: content.github.length }
      : null,
    content.ai.length > 0
      ? { id: "sec-ai", label: "03 AI 前沿动态", count: content.ai.length }
      : null,
    techCount > 0
      ? { id: "sec-tech", label: "04 技术资讯生态", count: techCount }
      : null,
    content.news.length > 0
      ? { id: "sec-news", label: "05 全球时事要闻", count: content.news.length }
      : null,
    content.deepDive
      ? { id: "sec-deep-dive", label: "06 今日深度解读", count: null }
      : null,
    { id: "sec-takeaway", label: "07 主编洞察与来源", count: null },
  ].filter(Boolean) as Array<{ id: string; label: string; count: number | null }>;

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <ListTree className="h-4 w-4 text-indigo-500" />
            本期目录
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pb-4">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <span>{sec.label}</span>
              {sec.count !== null && (
                <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-bold text-foreground">
                  {sec.count}
                </span>
              )}
            </a>
          ))}
        </CardContent>
      </Card>

      {recent && recent.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-indigo-500" />
                近期归档
              </span>
              {totalIssues !== undefined && (
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  共 {totalIssues} 期
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pb-4">
            {recent.slice(0, 7).map((item, idx) => (
              <div key={item.digest_date}>
                <a
                  href={`/digest/${item.digest_date}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/digest/${item.digest_date}`);
                  }}
                  className="group block rounded-lg p-2 transition-colors hover:bg-secondary/70"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] font-semibold text-muted-foreground">
                    <span>{item.digest_date}</span>
                    <span>{item.item_count} 条</span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs font-semibold leading-snug text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {item.headline}
                  </div>
                </a>
                {idx < Math.min(recent.length, 7) - 1 && <Separator className="mt-1" />}
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 w-full"
              onClick={() => onNavigate("/archive")}
            >
              浏览全部归档 →
            </Button>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
