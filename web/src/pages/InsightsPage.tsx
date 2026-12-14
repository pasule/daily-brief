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
import { AnimatedContent, BlurText, CountUp } from "@/components/reactbits";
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

const COLORS = {
  github: "#2B4C7E",
  ai: "#1F6F54",
  tech: "#246685",
  news: "#A6622B",
};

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
          <BarChart3 className="mx-auto h-10 w-10 text-primary" />
          <h1 className="font-editorial text-2xl font-bold text-foreground">
            暂无跨期数据趋势
          </h1>
          <p className="text-sm text-muted-foreground">
            随着每日简报自动刊发，D1 将持续沉淀期次资讯统计与 GitHub 仓库 Star 快照，自动绘制长期趋势图。
          </p>
          <div className="flex justify-center gap-3 pt-1">
            <Button type="button" className="rounded-full" onClick={() => setDemoMode(true)}>
              预览示例数据看板
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => onNavigate("/")}
            >
              返回今日头版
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
    github: { label: "GitHub 开源", color: COLORS.github },
    ai: { label: "AI 前沿", color: COLORS.ai },
    tech: { label: "技术资讯", color: COLORS.tech },
    news: { label: "全球时事", color: COLORS.news },
  };

  const starConfig: ChartConfig = {
    stars: { label: "上榜仓库当日净增 Stars", color: COLORS.ai },
  };

  return (
    <div className="space-y-8">
      <div className="editorial-double-rule flex flex-wrap items-end justify-between gap-3 border-b border-border pt-5 pb-4">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            LONGITUDINAL DATA DESK
          </div>
          <h1 className="font-editorial mt-1.5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            <BlurText text="跨期数据趋势洞察" delay={35} />
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            聚合 Cloudflare D1 历史归档与 GitHub 每日仓库快照数据
          </p>
        </div>
        {demoMode && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setDemoMode(false)}
          >
            退出示例模式
          </Button>
        )}
      </div>

      {/* Broadsheet KPI Strip */}
      <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-4 sm:divide-y-0">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>已刊发归档期数</span>
            <Layers className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
          </div>
          <div className="mt-2.5">
            <CountUp
              to={totalIssues}
              className="font-editorial text-3xl font-bold text-foreground"
            />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>累计精选资讯</span>
            <Activity className="h-4 w-4 text-[#1F6F54] dark:text-[#4CB38D]" />
          </div>
          <div className="mt-2.5">
            <CountUp
              to={totalArticles}
              className="font-editorial text-3xl font-bold text-foreground"
            />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>追踪开源项目</span>
            <GitBranch className="h-4 w-4 text-[#246685] dark:text-[#5AA5C7]" />
          </div>
          <div className="mt-2.5">
            <CountUp
              to={effectiveRepos.length}
              className="font-editorial text-3xl font-bold text-foreground"
            />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>单日峰值 Star 增量</span>
            <TrendingUp className="h-4 w-4 text-[#A6622B] dark:text-[#D99757]" />
          </div>
          <div className="mt-2.5">
            <CountUp
              to={peakStars}
              prefix="+"
              className="font-editorial text-3xl font-bold text-[#1F6F54] dark:text-[#4CB38D]"
            />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <AnimatedContent>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">近 14 期各专栏资讯量走势</CardTitle>
              <CardDescription>堆叠面积图呈现四大专栏每日配比演变</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={volumeConfig} className="h-[250px] w-full">
                <AreaChart data={areaRows} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid vertical={false} strokeDasharray="2 4" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip
                    content={<ChartTooltipContent valueFormatter={(v) => `${v} 条`} />}
                  />
                  <Area type="monotone" dataKey="github" stackId="1" stroke={COLORS.github} fill={COLORS.github} fillOpacity={0.22} />
                  <Area type="monotone" dataKey="ai" stackId="1" stroke={COLORS.ai} fill={COLORS.ai} fillOpacity={0.22} />
                  <Area type="monotone" dataKey="tech" stackId="1" stroke={COLORS.tech} fill={COLORS.tech} fillOpacity={0.22} />
                  <Area type="monotone" dataKey="news" stackId="1" stroke={COLORS.news} fill={COLORS.news} fillOpacity={0.22} />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">每日上榜开源项目净增 Stars</CardTitle>
              <CardDescription>追踪 GitHub 开源社区整体热度脉动</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={starConfig} className="h-[250px] w-full">
                <BarChart data={areaRows} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                  <CartesianGrid vertical={false} strokeDasharray="2 4" />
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
                  <Bar dataKey="stars" fill={COLORS.ai} radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </AnimatedContent>

      {/* Top Tracked Repos Leaderboard */}
      {effectiveRepos.length > 0 && (
        <AnimatedContent>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Star className="h-4 w-4 text-[#A6622B] dark:text-[#D99757]" />
                高频与高增长开源项目榜
              </CardTitle>
              <CardDescription>来自 Cloudflare D1 `repo_snapshots` 持久化快照</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>项目仓库</TableHead>
                    <TableHead>语言</TableHead>
                    <TableHead>协议</TableHead>
                    <TableHead className="text-right">累计 Stars</TableHead>
                    <TableHead className="text-right">单日峰值新增</TableHead>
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
                          className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-primary"
                        >
                          <span>{repo.repoName}</span>
                          <ExternalLink className="h-3 w-3 opacity-50" />
                        </a>
                      </TableCell>
                      <TableCell>
                        <Badge variant="indigo">{repo.language || "—"}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {repo.license || "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        {formatCompactNumber(repo.stars)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold text-[#1F6F54] dark:text-[#4CB38D]">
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
        </AnimatedContent>
      )}
    </div>
  );
}
