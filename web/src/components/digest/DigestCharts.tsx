import { Activity, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCompactNumber } from "@/lib/utils";
import type {
  DigestContent,
  DigestHistoryStat,
  RepoTrendSeries,
} from "@/types/digest";

export interface DigestChartsProps {
  content: DigestContent;
  repoTrends: RepoTrendSeries[];
  historyStats: DigestHistoryStat[];
}

const LINE_COLORS = ["#6366F1", "#10B981", "#0EA5E9", "#F59E0B"];

export function DigestCharts({
  content,
  repoTrends,
  historyStats,
}: DigestChartsProps) {
  const techCount = content.tech?.length ?? 0;

  // 1. GitHub Bar Chart Data
  const hasTodayStars = content.github.some((g) => (g.todayStars ?? 0) > 0);
  const githubBarData = [...content.github]
    .sort((a, b) =>
      hasTodayStars
        ? (b.todayStars ?? 0) - (a.todayStars ?? 0)
        : (b.stars ?? 0) - (a.stars ?? 0)
    )
    .slice(0, 6)
    .map((repo) => {
      const shortName = repo.name.includes("/")
        ? repo.name.split("/")[1] || repo.name
        : repo.name;
      return {
        name: shortName.length > 16 ? `${shortName.slice(0, 15)}…` : shortName,
        fullName: repo.name,
        metric: hasTodayStars ? repo.todayStars ?? 0 : repo.stars ?? 0,
        stars: repo.stars ?? 0,
        growthRate: repo.growthRate,
      };
    });

  const barConfig: ChartConfig = {
    metric: {
      label: hasTodayStars ? "今日新增 Stars" : "累计 Stars",
      color: hasTodayStars ? "#10B981" : "#6366F1",
    },
  };

  // 2. Category Distribution Donut Chart Data
  const pieData = [
    { name: "GitHub 开源", key: "github", value: content.github.length, fill: "#6366F1" },
    { name: "AI 前沿", key: "ai", value: content.ai.length, fill: "#10B981" },
    { name: "技术资讯", key: "tech", value: techCount, fill: "#0EA5E9" },
    { name: "全球时事", key: "news", value: content.news.length, fill: "#F59E0B" },
  ].filter((d) => d.value > 0);

  const totalItems = pieData.reduce((acc, d) => acc + d.value, 0);

  const pieConfig: ChartConfig = {
    github: { label: "GitHub 开源", color: "#6366F1" },
    ai: { label: "AI 前沿", color: "#10B981" },
    tech: { label: "技术资讯", color: "#0EA5E9" },
    news: { label: "全球时事", color: "#F59E0B" },
  };

  // 3. Multi-day Repo 7-Day Trend Series
  const multiDaySeries = repoTrends.filter((s) => s.points.length >= 2).slice(0, 3);
  const allDates = [
    ...new Set(multiDaySeries.flatMap((s) => s.points.map((p) => p.date))),
  ].sort();

  const repoTrendRows = allDates.map((date) => {
    const row: Record<string, string | number> = { date: date.slice(5) };
    multiDaySeries.forEach((series, idx) => {
      const point = series.points.find((p) => p.date === date);
      if (point) {
        row[`repo_${idx}`] = point.todayStars > 0 ? point.todayStars : point.stars;
      }
    });
    return row;
  });

  const repoLineConfig: ChartConfig = {};
  multiDaySeries.forEach((series, idx) => {
    const shortName = series.repoName.includes("/")
      ? series.repoName.split("/")[1] || series.repoName
      : series.repoName;
    repoLineConfig[`repo_${idx}`] = {
      label: shortName,
      color: LINE_COLORS[idx % LINE_COLORS.length],
    };
  });

  // 4. Recent Digests Volume Trend
  const volumeRows = historyStats.map((item) => ({
    date: item.digestDate.slice(5),
    github: item.githubCount,
    ai: item.aiCount,
    tech: item.techCount,
    news: item.newsCount,
    stars: item.totalTodayStars,
  }));

  const volumeConfig: ChartConfig = {
    github: { label: "GitHub", color: "#6366F1" },
    ai: { label: "AI 前沿", color: "#10B981" },
    tech: { label: "技术资讯", color: "#0EA5E9" },
    news: { label: "全球时事", color: "#F59E0B" },
  };

  const defaultTrendTab = multiDaySeries.length > 0 ? "repo-trend" : "issue-volume";

  return (
    <section id="sec-dashboard" className="scroll-mt-24 space-y-4">
      <div className="flex items-end justify-between border-b border-border pb-2.5">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            DATA VISUALIZATION · DASHBOARD
          </div>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-foreground">
            今日数据看板与趋势分析
          </h2>
        </div>
        <Badge variant="slate" className="hidden sm:inline-flex">
          交互图表 · Recharts
        </Badge>
      </div>

      {/* Top Row: Horizontal Bar + Donut Distribution */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                {hasTodayStars
                  ? "GitHub 热门项目今日增长排行"
                  : "GitHub 热门项目总 Star 排行"}
              </CardTitle>
              <Badge variant="emerald">
                {hasTodayStars ? "今日新增 Stars" : "累计 Stars"}
              </Badge>
            </div>
            <CardDescription>
              {hasTodayStars
                ? "横向柱状图对比今日上榜仓库的 Star 增量"
                : "横向柱状图对比上榜仓库的累计 Star 体量"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {githubBarData.length > 0 ? (
              <ChartContainer config={barConfig} className="h-[220px] w-full">
                <BarChart
                  data={githubBarData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCompactNumber(Number(v))}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={116}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                    content={
                      <ChartTooltipContent
                        valueFormatter={(val) =>
                          hasTodayStars
                            ? `+${Number(val).toLocaleString("en-US")} Stars`
                            : `★ ${Number(val).toLocaleString("en-US")}`
                        }
                      />
                    }
                  />
                  <Bar
                    dataKey="metric"
                    fill={hasTodayStars ? "#10B981" : "#6366F1"}
                    radius={[0, 6, 6, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="flex h-[200px] items-center justify-center text-xs text-muted-foreground">
                本期暂无 GitHub 排行数据
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChartIcon className="h-4 w-4 text-indigo-500" />
              今日资讯板块分布
            </CardTitle>
            <CardDescription>各垂直板块入选条数与占比</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative flex flex-col items-center">
              <ChartContainer config={pieConfig} className="h-[175px] w-full">
                <PieChart>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        hideLabel
                        valueFormatter={(val) => `${val} 条`}
                      />
                    }
                  />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.key} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute top-[72px] flex flex-col items-center">
                <span className="font-mono text-2xl font-extrabold text-foreground">
                  {totalItems}
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground">
                  条精选
                </span>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {pieData.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono font-bold text-muted-foreground">
                    {item.value} ({Math.round((item.value / Math.max(1, totalItems)) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Multi-Day Trends (Tabs) */}
      {(multiDaySeries.length > 0 || volumeRows.length >= 2) && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-indigo-500" />
                  多日热度趋势追踪
                </CardTitle>
                <CardDescription>
                  基于 Cloudflare D1 每日持久化快照与历史期次统计
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={defaultTrendTab}>
              <TabsList>
                <TabsTrigger value="repo-trend">热门项目近 7 日 Star 趋势</TabsTrigger>
                <TabsTrigger value="issue-volume">近期简报资讯量分布</TabsTrigger>
              </TabsList>

              <TabsContent value="repo-trend">
                {multiDaySeries.length > 0 ? (
                  <div>
                    <div className="mb-3 flex flex-wrap gap-3">
                      {multiDaySeries.map((series, idx) => (
                        <div
                          key={series.repoName}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: LINE_COLORS[idx % LINE_COLORS.length],
                            }}
                          />
                          <span>{series.repoName}</span>
                        </div>
                      ))}
                    </div>
                    <ChartContainer config={repoLineConfig} className="h-[220px] w-full">
                      <LineChart
                        data={repoTrendRows}
                        margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                      >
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
                              valueFormatter={(val) =>
                                `+${Number(val).toLocaleString("en-US")}`
                              }
                            />
                          }
                        />
                        {multiDaySeries.map((series, idx) => (
                          <Line
                            key={series.repoName}
                            type="monotone"
                            dataKey={`repo_${idx}`}
                            stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                            strokeWidth={2.5}
                            dot={{ r: 3.5 }}
                            activeDot={{ r: 5 }}
                            connectNulls
                          />
                        ))}
                      </LineChart>
                    </ChartContainer>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
                    连续运行 2 天以上后，D1 快照表（`repo_snapshots`）将自动绘制上榜仓库的 7 日 Star 增长折线图。
                  </div>
                )}
              </TabsContent>

              <TabsContent value="issue-volume">
                {volumeRows.length >= 2 ? (
                  <ChartContainer config={volumeConfig} className="h-[220px] w-full">
                    <AreaChart
                      data={volumeRows}
                      margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent valueFormatter={(v) => `${v} 条`} />
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="github"
                        stackId="1"
                        stroke="#6366F1"
                        fill="#6366F1"
                        fillOpacity={0.28}
                      />
                      <Area
                        type="monotone"
                        dataKey="ai"
                        stackId="1"
                        stroke="#10B981"
                        fill="#10B981"
                        fillOpacity={0.28}
                      />
                      <Area
                        type="monotone"
                        dataKey="tech"
                        stackId="1"
                        stroke="#0EA5E9"
                        fill="#0EA5E9"
                        fillOpacity={0.28}
                      />
                      <Area
                        type="monotone"
                        dataKey="news"
                        stackId="1"
                        stroke="#F59E0B"
                        fill="#F59E0B"
                        fillOpacity={0.28}
                      />
                    </AreaChart>
                  </ChartContainer>
                ) : (
                  <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
                    归档满 2 期简报后，将自动展示各板块每日精选数量趋势。
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
