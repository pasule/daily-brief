import { Input as UiInput } from "@ui-sdk/react/input";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Mail,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { AnimatedContent, BlurText, CountUp, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
          ? `检索「${query}」 · 历史归档 · 每日热点简报`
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
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5 pt-5">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
            ARCHIVE &amp; FULL-TEXT SEARCH
          </div>
          <h1 className="font-editorial mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <BlurText text={query ? `检索「${query}」` : "往期简报归档库"} delay={35} />
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            共检索到{" "}
            <CountUp to={total} className="font-mono font-bold text-primary" />{" "}
            期数字简报与邮件存档
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <UiInput
              type="search"
              value={searchInput}
              onValueChange={(val) => setSearchInput(val)}
              placeholder="按标题、日期、关键词搜索…"
              className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>
          <Button type="submit" className="h-10 rounded-full px-5 text-sm">
            检索
          </Button>
          {query && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full"
              onClick={() => onNavigate("/archive")}
              aria-label="清空检索"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </form>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <Card>
          <CardContent className="p-8 text-center text-base text-muted-foreground">
            加载归档失败：{error}
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="space-y-4 p-10 text-center">
            <h2 className="font-editorial text-2xl font-bold text-foreground">
              暂无匹配的简报记录
            </h2>
            <p className="text-base text-muted-foreground">
              {query
                ? "请尝试更换关键词，或清除筛选查看全部历史简报。"
                : "等待第一期自动化早报生成后，所有期次都会按日期归档于此。"}
            </p>
            <div className="flex justify-center gap-2 pt-1">
              {query ? (
                <Button type="button" className="rounded-full" onClick={() => onNavigate("/archive")}>
                  查看全部归档
                </Button>
              ) : (
                <Button type="button" className="rounded-full" onClick={() => onNavigate("/")}>
                  返回今日头版
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const statusVariant =
              item.email_status === "sent"
                ? "emerald"
                : item.email_status === "failed"
                  ? "amber"
                  : "slate";
            const statusLabel =
              item.email_status === "sent"
                ? "邮件已投递"
                : item.email_status === "skipped"
                  ? "仅归档"
                  : item.email_status === "failed"
                    ? "投递失败"
                    : "待投递";

            return (
              <AnimatedContent key={item.id} delay={Math.min(idx * 0.04, 0.2)}>
                <SpotlightCard className="group hover:border-foreground/25">
                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-primary">
                          <Calendar className="h-4 w-4" />
                          {item.digest_date}
                        </span>
                        <Badge variant="indigo" className="font-mono">
                          {item.item_count} 条精选
                        </Badge>
                        <Badge variant={statusVariant}>{statusLabel}</Badge>
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        {item.llm_model}
                      </span>
                    </div>

                    <a
                      href={`/digest/${item.digest_date}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/digest/${item.digest_date}`);
                      }}
                      className="font-editorial mt-3 block text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-2xl"
                    >
                      {item.headline}
                    </a>

                    <p className="mt-2.5 line-clamp-2 text-[15px] leading-[1.8] text-muted-foreground">
                      {item.editor_lead}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-sm">
                      <a
                        href={`/digest/${item.digest_date}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/digest/${item.digest_date}`);
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        阅读完整看板 →
                      </a>
                      <a
                        href={`/digest/${item.digest_date}/email`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
                      >
                        <Mail className="h-4 w-4" />
                        邮件原稿
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              </AnimatedContent>
            );
          })}
        </div>
      )}

      {/* Native @ui-sdk/react/pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center border-t border-border pt-6">
          <Pagination
            aria-label="归档分页"
            page={page}
            pageCount={totalPages}
            onPageChange={(nextPage) => onNavigate(buildArchiveUrl(nextPage, query))}
          >
            <PaginationList className="flex items-center gap-1.5">
              {({ items: pageItems }) => (
                <>
                  <PaginationItem>
                    <PaginationPrevious className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:border-foreground/30 disabled:opacity-40 cursor-pointer">
                      <ChevronLeft className="h-4 w-4" />
                      <span>上一页</span>
                    </PaginationPrevious>
                  </PaginationItem>

                  {pageItems.map((entry) => (
                    <PaginationItem key={entry}>
                      {typeof entry === "number" ? (
                        <PaginationLink
                          page={entry}
                          className="inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-border bg-card px-3 font-mono text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 data-[current]:border-primary data-[current]:bg-primary data-[current]:text-primary-foreground cursor-pointer"
                        />
                      ) : (
                        <PaginationEllipsis className="inline-flex h-9 w-9 items-center justify-center text-muted-foreground">
                          <Ellipsis className="h-4 w-4" />
                        </PaginationEllipsis>
                      )}
                    </PaginationItem>
                  ))}

                  <PaginationItem>
                    <PaginationNext className="inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:border-foreground/30 disabled:opacity-40 cursor-pointer">
                      <span>下一页</span>
                      <ChevronRight className="h-4 w-4" />
                    </PaginationNext>
                  </PaginationItem>
                </>
              )}
            </PaginationList>
          </Pagination>
        </div>
      )}
    </div>
  );
}
