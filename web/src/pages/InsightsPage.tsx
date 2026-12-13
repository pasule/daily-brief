import {
  Activity,
  BarChart3,
  ExternalLink,
  GitBranch,
  Layers,
  Star,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchTrendsAnalytics } from "@/lib/api";
import { SAMPLE_DIGEST_PREVIEW } from "@/lib/sample-digest";
import { formatCompactNumber } from "@/lib/utils";
import type { SiteMeta, TrendsAnalyticsResponse } from "@/types/digest";

export interface InsightsPageProps {
  onNavigate: (path: string) => void;
  onSiteMetaLoaded?: (meta: SiteMeta) => void;
}

export function InsightsPage({ onNavigate, onSiteMetaLoaded }: InsightsPageProps) {
  const [data, setData] = useState<TrendsAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetchTrendsAnalytics(controller.signal)
      .then((res) => {
        setData(res);
        onSiteMetaLoaded?.(res.siteMeta);
        document.title = `数据趋势洞察 · ${res.siteMeta.siteTitle}`;
      })
      .catch(() => {
        if (!controller.signal.aborted) setData(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [onSiteMetaLoaded]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  const effectiveHistory = demoMode
    ? SAMPLE_DIGEST_PREVIEW.historyStats
    : data?.historyStats ?? [];

  const effectiveRepos = demoMode
    ? SAMPLE_DIGEST_PREVIEW.content.github.map((g) => ({
        repoName: g.name,
        latestDate: SAMPLE_DIGEST_PREVIEW.digestDate,
        stars: g.stars ?? 0,
        todayStars: g.todayStars ?? 0,
        forks: g.forks ?? null,
        language: g.language ?? null,
        license: g.license ?? null,
        url: g.url,
        appearances: 3,
      }))
    : data?.topRepos ?? [];

  const totalIssues = demoMode ? effectiveHistory.length : data?.totalIssues ?? 0;

  if (effectiveHistory.length === 0 && effectiveRepos.length === 0) {
    return (
      <Card className="mx-auto max-w-2xl border-dashed">
        <CardContent className="space-y-4 p-10 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-indigo-500" />
          <h1 className="text-xl font-extrabold text-foreground">暂无跨期数据趋势</h1>
          <p className="text-sm text-muted-foreground">
            随着每日简报自动运行，D1 将持续沉淀期次资讯统计与 GitHub 仓库 Star 快照，自动绘制长期热度趋势图。
          </p>
          <div className="flex justify-center gap-3">
            <Button type="button" onClick={() => setDemoMode(true)}>
              查看示例数据看板
            </Button>
            <Button type="button" variant="outline" onClick={() => onNavigate("/")}>
              返回首页
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalArticles = effectiveHistory.reduce((acc, s) => acc + s.totalItems, 0);
  const peakStars = Math.max(0, ...effectiveHistory.map((s) => s.totalTodayStars));

  const areaRows = effectiveHistory.map((row) => ({
    date: row.digestDate.slice(5),
    github: row.githubCount,
    ai: row.aiCount,
    tech: row.techCount,
    news: row.newsCount,
    stars: row.totalTodayStars,
  }));

  const volumeConfig: ChartConfig = {
    github: { label: "GitHub 开源", color: "#6366F1" },
    ai: { label: "AI 前沿", color: "#10B981" },
    tech: { label: "技术资讯", color: "#0EA5E9" },
    news: { label: "全球时事", color: "#F59E0B" },
  };

  const starConfig: ChartConfig = {
    stars: { label: "上榜仓库今日新增 Stars", color: "#10B981" },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            ANALYTICS &amp; LONGITUDINAL INSIGHTS
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            跨期数据趋势洞察
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            聚合 Cloudflare D1 历史归档与 GitHub 每日快照数据
          </p>
        </div>
        {demoMode && (
          <Button type="button" variant="outline" size="sm" onClick={() => setDemoMode(false)}>
            退出示例模式
          </Button>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>已归档期数</span>
              <Layers className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-foreground">
              {totalIssues}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>近期精选条目</span>
              <Activity className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-foreground">
              {totalArticles}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>追踪开源项目</span>
              <GitBranch className="h-4 w-4 text-sky-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-foreground">
              {effectiveRepos.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>单日最高 Star 增幅</span>
              <TrendingUp className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              +{peakStars.toLocaleString("en-US")}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">近 14 期各板块资讯量趋势</CardTitle>
            <CardDescription>堆叠面积图展示四板块每日精选配比</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={volumeConfig} className="h-[250px] w-full">
              <AreaChart data={areaRows} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip
                  content={<ChartTooltipContent valueFormatter={(v) => `${v} 条`} />}
                />
                <Area type="monotone" dataKey="github" stackId="1" stroke="#6366F1" fill="#6366F1" fillOpacity={0.3} />
                <Area type="monotone" dataKey="ai" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                <Area type="monotone" dataKey="tech" stackId="1" stroke="#0EA5E9" fill="#0EA5E9" fillOpacity={0.3} />
                <Area type="monotone" dataKey="news" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.3} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">每日上榜开源项目总 Star 增量</CardTitle>
            <CardDescription>观察 GitHub 社区整体活跃度波动</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={starConfig} className="h-[250px] w-full">
              <BarChart data={areaRows} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCompactNumber(Number(v))}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      valueFormatter={(v) => `+${Number(v).toLocaleString("en-US")} Stars`}
                    />
                  }
                />
                <Bar dataKey="stars" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Tracked Repos Leaderboard */}
      {effectiveRepos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Star className="h-4 w-4 text-amber-500" />
              近期高频与高增长开源项目榜
            </CardTitle>
            <CardDescription>来自 D1 `repo_snapshots` 持久化快照记录</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目仓库</TableHead>
                  <TableHead>语言</TableHead>
                  <TableHead>协议</TableHead>
                  <TableHead className="text-right">累计 Stars</TableHead>
                  <TableHead className="text-right">单日最高新增</TableHead>
                  <TableHead className="text-right">上榜天数</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {effectiveRepos.map((repo) => (
                  <TableRow key={repo.repoName}>
                    <TableCell className="font-semibold">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-foreground hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        <span>{repo.repoName}</span>
                        <ExternalLink className="h-3 w-3 opacity-60" />
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge variant="indigo">{repo.language || "—"}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {repo.license || "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold">
                      {formatCompactNumber(repo.stars)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {repo.todayStars > 0
                        ? `+${repo.todayStars.toLocaleString("en-US")}`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {repo.appearances} 天
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
