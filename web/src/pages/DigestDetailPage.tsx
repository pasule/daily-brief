import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { DigestView } from "@/components/digest/DigestView";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchDigestByDate } from "@/lib/api";
import type { DigestDetailResponse, SiteMeta } from "@/types/digest";

export interface DigestDetailPageProps {
  date: string;
  onNavigate: (path: string) => void;
  onSiteMetaLoaded?: (meta: SiteMeta) => void;
}

export function DigestDetailPage({
  date,
  onNavigate,
  onSiteMetaLoaded,
}: DigestDetailPageProps) {
  const [digest, setDigest] = useState<DigestDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError(null);

    fetchDigestByDate(date, controller.signal)
      .then((res) => {
        setDigest(res);
        onSiteMetaLoaded?.(res.siteMeta);
        document.title = `${res.digestDate} · ${res.content.headline} · ${res.siteMeta.siteTitle}`;
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("404") || msg.includes("400")) {
          setNotFound(true);
        } else {
          setError(msg);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [date, onSiteMetaLoaded]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (notFound || !digest) {
    return (
      <Card className="mx-auto max-w-xl border-dashed">
        <CardContent className="space-y-5 p-10 text-center">
          <h1 className="font-editorial text-2xl font-bold text-foreground sm:text-3xl">
            404 · 未找到 {date} 的简报
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {error || `尚未找到日期为 ${date} 的简报归档，请检查日期格式（YYYY-MM-DD）或浏览往期目录。`}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button type="button" className="rounded-full" onClick={() => onNavigate("/")}>
              返回今日头版
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => onNavigate("/archive")}
            >
              浏览全部归档
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <DigestView digest={digest} onNavigate={onNavigate} />

      {/* Prev / Next Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-7">
        <div>
          {digest.prevDate && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-full text-sm font-medium"
              onClick={() => onNavigate(`/digest/${digest.prevDate}`)}
            >
              <ArrowLeft className="h-4 w-4" />
              上一期 ({digest.prevDate})
            </Button>
          )}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="rounded-full text-sm font-medium"
          onClick={() => onNavigate("/archive")}
        >
          <BookOpen className="h-4 w-4" />
          全部历史归档
        </Button>

        <div>
          {digest.nextDate && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="rounded-full text-sm font-medium"
              onClick={() => onNavigate(`/digest/${digest.nextDate}`)}
            >
              下一期 ({digest.nextDate})
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
