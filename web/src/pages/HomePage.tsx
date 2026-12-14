import { Eye, Sparkles, Terminal } from "lucide-react";
import { useEffect, useState } from "react";
import { DigestView } from "@/components/digest/DigestView";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchLatestDigest } from "@/lib/api";
import {
  SAMPLE_DIGEST_PREVIEW,
  SAMPLE_RECENT_SUMMARIES,
} from "@/lib/sample-digest";
import type { LatestDigestResponse, SiteMeta } from "@/types/digest";

export interface HomePageProps {
  onNavigate: (path: string) => void;
  onSiteMetaLoaded?: (meta: SiteMeta) => void;
}

export function HomePage({ onNavigate, onSiteMetaLoaded }: HomePageProps) {
  const [data, setData] = useState<LatestDigestResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchLatestDigest(controller.signal)
      .then((res) => {
        setData(res);
        onSiteMetaLoaded?.(res.siteMeta);
        if (res.latest) {
          document.title = `${res.latest.content.headline} · ${res.siteMeta.siteTitle}`;
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [onSiteMetaLoaded]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-xl lg:col-span-7" />
          <Skeleton className="h-72 rounded-xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardContent className="space-y-4 p-8 text-center">
          <h2 className="font-editorial text-xl font-bold text-foreground">加载最新简报失败</h2>
          <p className="text-base text-muted-foreground">{error}</p>
          <Button type="button" onClick={() => window.location.reload()}>
            重试加载
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (demoMode) {
    return (
      <DigestView
        digest={SAMPLE_DIGEST_PREVIEW}
        recent={SAMPLE_RECENT_SUMMARIES}
        totalIssues={1}
        isDemo
        onExitDemo={() => setDemoMode(false)}
        onNavigate={onNavigate}
      />
    );
  }

  if (!data?.latest) {
    return (
      <Card className="mx-auto max-w-2xl border-dashed">
        <CardContent className="space-y-6 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="space-y-2.5">
            <h1 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              还没有生成第一期简报
            </h1>
            <p className="mx-auto max-w-lg text-base leading-relaxed text-muted-foreground">
              Cloudflare Cron 定时任务将在每天北京时间 08:00 自动采集 GitHub、AI、技术资讯与全球时事，生成 React Email 推送到你的邮箱并沉淀到此期刊站。
            </p>
          </div>

          <div className="mx-auto max-w-lg rounded-xl border border-border/80 bg-muted/45 p-4 text-left font-mono text-sm text-foreground">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Terminal className="h-3.5 w-3.5 text-primary" />
              立即手动触发一次试跑（dryRun）
            </div>
            <code className="break-all">
              POST /api/admin/trigger · Authorization: Bearer &lt;ADMIN_TOKEN&gt;
            </code>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button type="button" onClick={() => setDemoMode(true)}>
              <Eye className="h-4 w-4" />
              预览新版示例简报与可视化看板
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigate("/archive")}
            >
              查看归档页
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <DigestView
      digest={data.latest}
      recent={data.recent}
      totalIssues={data.totalIssues}
      onNavigate={onNavigate}
    />
  );
}
