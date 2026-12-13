import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Mail,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchArchiveDigests } from "@/lib/api";
import type { DigestSummaryRow } from "@/types/digest";

export interface ArchivePageProps {
  query: string;
  page: number;
  onNavigate: (path: string) => void;
}

const PAGE_SIZE = 12;

export function ArchivePage({ query, page, onNavigate }: ArchivePageProps) {
  const [searchInput, setSearchInput] = useState(query);
  const [items, setItems] = useState<DigestSummaryRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const offset = Math.max(0, (page - 1) * PAGE_SIZE);

    fetchArchiveDigests({ query, limit: PAGE_SIZE, offset }, controller.signal)
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
        document.title = query
          ? `搜索「${query}」 · 历史归档 · 每日热点简报`
          : "历史归档 · 每日热点简报";
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const buildArchiveUrl = (nextPage: number, nextQuery: string) => {
    const sp = new URLSearchParams();
    if (nextQuery.trim()) sp.set("q", nextQuery.trim());
    if (nextPage > 1) sp.set("page", String(nextPage));
    const qs = sp.toString();
    return qs ? `/archive?${qs}` : "/archive";
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    onNavigate(buildArchiveUrl(1, searchInput));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            ARCHIVE &amp; FULL-TEXT SEARCH
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {query ? `搜索「${query}」` : "历史简报归档"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            共检索到 <span className="font-mono font-bold text-foreground">{total}</span> 期简报
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="按标题、日期、关键词搜索…"
              className="pl-9"
            />
          </div>
          <Button type="submit">搜索</Button>
          {query && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => onNavigate("/archive")}
              aria-label="清空搜索"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      ) : error ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            加载归档失败：{error}
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="space-y-3 p-10 text-center">
            <h2 className="text-lg font-extrabold text-foreground">暂无匹配的简报记录</h2>
            <p className="text-sm text-muted-foreground">
              {query
                ? "请尝试更换关键词，或清除筛选查看全部历史简报。"
                : "等待第一期自动化早报生成后，所有期次都会按日期归档于此。"}
            </p>
            <div className="flex justify-center gap-2">
              {query ? (
                <Button type="button" onClick={() => onNavigate("/archive")}>
                  查看全部归档
                </Button>
              ) : (
                <Button type="button" onClick={() => onNavigate("/")}>
                  返回首页
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const statusVariant =
              item.email_status === "sent"
                ? "emerald"
                : item.email_status === "failed"
                  ? "amber"
                  : "slate";
            const statusLabel =
              item.email_status === "sent"
                ? "已投递"
                : item.email_status === "skipped"
                  ? "仅归档"
                  : item.email_status === "failed"
                    ? "投递失败"
                    : "待投递";

            return (
              <Card
                key={item.id}
                className="group transition-all hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/60"
              >
                <CardContent className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-foreground">
                        <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                        {item.digest_date}
                      </span>
                      <Badge variant="indigo" className="font-mono">
                        {item.item_count} 条精选
                      </Badge>
                      <Badge variant={statusVariant}>{statusLabel}</Badge>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                      <Sparkles className="h-3 w-3 text-emerald-500" />
                      {item.llm_model}
                    </span>
                  </div>

                  <a
                    href={`/digest/${item.digest_date}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/digest/${item.digest_date}`);
                    }}
                    className="mt-2.5 block text-lg font-extrabold leading-snug text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                  >
                    {item.headline}
                  </a>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {item.editor_lead}
                  </p>

                  <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
                    <a
                      href={`/digest/${item.digest_date}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/digest/${item.digest_date}`);
                      }}
                      className="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      阅读完整看板 →
                    </a>
                    <a
                      href={`/digest/${item.digest_date}/email`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      邮件版
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border pt-5">
          <div>
            {page > 1 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigate(buildArchiveUrl(page - 1, query))}
              >
                <ArrowLeft className="h-4 w-4" />
                上一页
              </Button>
            )}
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            第 {page} / {totalPages} 页
          </span>
          <div>
            {page < totalPages && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigate(buildArchiveUrl(page + 1, query))}
              >
                下一页
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
