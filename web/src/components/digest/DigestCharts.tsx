import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Activity, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { useState } from "react";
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
import { AnimatedContent, CountUp } from "@/components/reactbits";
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

const EDITORIAL_COLORS = {
  github: "#2B4C7E",
  ai: "#1F6F54",
  tech: "#246685",
  news: "#A6622B",
};

const LINE_COLORS = [
  EDITORIAL_COLORS.github,
  EDITORIAL_COLORS.ai,
  EDITORIAL_COLORS.news,
  EDITORIAL_COLORS.tech,
];

export function DigestCharts({
  content,
  repoTrends,
  historyStats,
}: DigestChartsProps) {
  const techCount = content.tech?.length ?? 0;

  // Exclude +0 stub entries from "todayStars" ranking
  const growingGithubRepos = [...content.github]
    .filter((g) => (g.todayStars ?? 0) > 0)
    .sort((a, b) => (b.todayStars ?? 0) - (a.todayStars ?? 0))
    .slice(0, 6);

  const totalStarsRepos = [...content.github]
    .filter((g) => (g.stars ?? 0) > 0)
    .sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
    .slice(0, 6);

  const canShowTodayStars = growingGithubRepos.length >= 2;
  const [barMetric, setBarMetric] = useState<"today" | "total">(
    canShowTodayStars ? "today" : "total"
  );

  const activeBarRepos =
    barMetric === "today" && growingGithubRepos.length > 0
      ? growingGithubRepos
      : totalStarsRepos;

  const isShowingToday = barMetric === "today" && growingGithubRepos.length > 0;

  const githubBarData = activeBarRepos.map((repo) => {
    const shortName = repo.name.includes("/")
      ? repo.name.split("/")[1] || repo.name
      : repo.name;
    return {
      name: shortName.length > 16 ? `${shortName.slice(0, 15)}…` : shortName,
      fullName: repo.name,
      metric: isShowingToday ? repo.todayStars ?? 0 : repo.stars ?? 0,
      stars: repo.stars ?? 0,
      growthRate: repo.growthRate,
    };
  });

  const barConfig: ChartConfig = {
    metric: {
      label: isShowingToday ? "今日新增 Stars" : "累计 Stars",
      color: isShowingToday ? EDITORIAL_COLORS.ai : EDITORIAL_COLORS.github,
    },
  };

  const pieData = [
    {
      name: "GitHub 开源",
      key: "github",
      value: content.github.length,
      fill: EDITORIAL_COLORS.github,
    },
    {
      name: "AI 前沿",
      key: "ai",
      value: content.ai.length,
      fill: EDITORIAL_COLORS.ai,
    },
    {
      name: "技术资讯",
      key: "tech",
      value: techCount,
      fill: EDITORIAL_COLORS.tech,
    },
    {
      name: "全球时事",
      key: "news",
      value: content.news.length,
      fill: EDITORIAL_COLORS.news,
    },
  ].filter((d) => d.value > 0);

  const totalItems = pieData.reduce((acc, d) => acc + d.value, 0);

  const pieConfig: ChartConfig = {
    github: { label: "GitHub 开源", color: EDITORIAL_COLORS.github },
    ai: { label: "AI 前沿", color: EDITORIAL_COLORS.ai },
    tech: { label: "技术资讯", color: EDITORIAL_COLORS.tech },
    news: { label: "全球时事", color: EDITORIAL_COLORS.news },
  };

  const multiDaySeries = repoTrends
    .filter((s) => s.points.length >= 2)
    .slice(0, 3);
  const allDates = [
    ...new Set(multiDaySeries.flatMap((s) => s.points.map((p) => p.date))),
  ].sort();

  const repoTrendRows = allDates.map((date) => {
    const row: Record<string, string | number> = { date: date.slice(5) };
    multiDaySeries.forEach((series, idx) => {
      const point = series.points.find((p) => p.date === date);
      if (point) {
        row[`repo_${idx}`] =
          point.todayStars > 0 ? point.todayStars : point.stars;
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

  const volumeRows = historyStats.map((item) => ({
    date: item.digestDate.slice(5),
    github: item.githubCount,
    ai: item.aiCount,
    tech: item.techCount,
    news: item.newsCount,
    stars: item.totalTodayStars,
  }));

  const volumeConfig: ChartConfig = {
    github: { label: "GitHub", color: EDITORIAL_COLORS.github },
    ai: { label: "AI 前沿", color: EDITORIAL_COLORS.ai },
    tech: { label: "技术资讯", color: EDITORIAL_COLORS.tech },
    news: { label: "全球时事", color: EDITORIAL_COLORS.news },
  };

  const defaultTrendTab =
    multiDaySeries.length > 0 ? "repo-trend" : "issue-volume";

  return (
    <AnimatedContent>
      <section id="sec-dashboard" className="scroll-mt-28 space-y-5">
        <div className="flex items-baseline justify-between border-b border-border pb-2.5">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              DATA DESK
            </span>
            <h2 className="font-editorial text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
              今日数据看板与趋势
            </h2>
          </div>
          <Badge
            variant="outline"
            className="hidden font-mono text-[11px] sm:inline-flex"
          >
            RECHARTS · LIVE SNAPSHOT
          </Badge>
        </div>

        {/* Top Row: Horizontal Bar + Donut Distribution */}
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4.5 w-4.5 text-[#1F6F54] dark:text-[#4CB38D]" />
                  {isShowingToday
                    ? "GitHub 上榜仓库今日增星排行"
                    : "GitHub 上榜仓库累计星标体量"}
                </CardTitle>

                {growingGithubRepos.length > 0 && totalStarsRepos.length > 0 && (
                  <SegmentedControl
                    aria-label="排行指标切换"
                    value={barMetric}
                    onValueChange={(v) => {
                      if (v === "today" || v === "total") setBarMetric(v);
                    }}
                  >
                    <SegmentedControlIndicator followHover />
                    <SegmentedControlItem value="today">
                      今日新增
                    </SegmentedControlItem>
                    <SegmentedControlItem value="total">
                      累计 Stars
                    </SegmentedControlItem>
                  </SegmentedControl>
                )}
              </div>
              <CardDescription>
                {isShowingToday
                  ? "仅呈现当日存在真实增量的活跃仓库（自动过滤零增量项）"
                  : "按累计总 Stars 对比本期精选项目体量"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {githubBarData.length > 0 ? (
                <ChartContainer config={barConfig} className="h-[240px] w-full">
                  <BarChart
                    data={githubBarData}
                    layout="vertical"
                    margin={{ top: 6, right: 24, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid horizontal={false} strokeDasharray="2 4" />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => formatCompactNumber(Number(v))}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={126}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip
                      cursor={{ fill: "rgba(166, 61, 47, 0.06)" }}
                      content={
                        <ChartTooltipContent
                          valueFormatter={(val) =>
                            isShowingToday
                              ? `+${Number(val).toLocaleString("en-US")} Stars`
                              : `★ ${Number(val).toLocaleString("en-US")}`
                          }
                        />
                      }
                    />
                    <Bar
                      dataKey="metric"
                      fill={
                        isShowingToday
                          ? EDITORIAL_COLORS.ai
                          : EDITORIAL_COLORS.github
                      }
                      radius={[0, 4, 4, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
                  本期暂无 GitHub 排行数据
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-4.5 w-4.5 text-[#2B4C7E] dark:text-[#6F94CC]" />
                版面板块配比
              </CardTitle>
              <CardDescription>四大核心专栏入选条数分布</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative flex flex-col items-center">
                <ChartContainer config={pieConfig} className="h-[185px] w-full">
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
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="pointer-events-none absolute top-[70px] flex flex-col items-center">
                  <CountUp
                    to={totalItems}
                    className="font-editorial text-2xl font-bold text-foreground"
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    条精选
                  </span>
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                {pieData.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-md border border-border/80 bg-secondary/45 px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.fill }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono font-semibold text-muted-foreground">
                      {item.value} (
                      {Math.round((item.value / Math.max(1, totalItems)) * 100)}
                      %)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row: Multi-Day Trends via @ui-sdk/react/tabs */}
        {(multiDaySeries.length > 0 || volumeRows.length >= 2) && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-primary" />
                跨日热度走势追踪
              </CardTitle>
              <CardDescription>
                源自 Cloudflare D1 每日仓库快照与历期归档数据
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={defaultTrendTab}>
                <TabsList ariaLabel="多日趋势视图">
                  <TabsTrigger value="repo-trend">
                    热门项目 7 日 Star 走势
                  </TabsTrigger>
                  <TabsTrigger value="issue-volume">
                    近期各期资讯量配比
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="repo-trend">
                  {multiDaySeries.length > 0 ? (
                    <div>
                      <div className="mb-3 flex flex-wrap gap-4">
                        {multiDaySeries.map((series, idx) => (
                          <div
                            key={series.repoName}
                            className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-foreground"
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor:
                                  LINE_COLORS[idx % LINE_COLORS.length],
                              }}
                            />
                            <span>{series.repoName}</span>
                          </div>
                        ))}
                      </div>
                      <ChartContainer
                        config={repoLineConfig}
                        className="h-[235px] w-full"
                      >
                        <LineChart
                          data={repoTrendRows}
                          margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid
                            vertical={false}
                            strokeDasharray="2 4"
                          />
                          <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) =>
                              formatCompactNumber(Number(v))
                            }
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
                              strokeWidth={2.2}
                              dot={{ r: 3 }}
                              activeDot={{ r: 5 }}
                              connectNulls
                            />
                          ))}
                        </LineChart>
                      </ChartContainer>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center text-sm text-muted-foreground">
                      连续刊发 2 天以上后，D1 快照表（`repo_snapshots`）将自动绘制上榜仓库的 7 日 Star 增长曲线。
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="issue-volume">
                  {volumeRows.length >= 2 ? (
                    <ChartContainer
                      config={volumeConfig}
                      className="h-[235px] w-full"
                    >
                      <AreaChart
                        data={volumeRows}
                        margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          strokeDasharray="2 4"
                        />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis tickLine={false} axisLine={false} />
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              valueFormatter={(v) => `${v} 条`}
                            />
                          }
                        />
                        <Area
                          type="monotone"
                          dataKey="github"
                          stackId="1"
                          stroke={EDITORIAL_COLORS.github}
                          fill={EDITORIAL_COLORS.github}
                          fillOpacity={0.22}
                        />
                        <Area
                          type="monotone"
                          dataKey="ai"
                          stackId="1"
                          stroke={EDITORIAL_COLORS.ai}
                          fill={EDITORIAL_COLORS.ai}
                          fillOpacity={0.22}
                        />
                        <Area
                          type="monotone"
                          dataKey="tech"
                          stackId="1"
                          stroke={EDITORIAL_COLORS.tech}
                          fill={EDITORIAL_COLORS.tech}
                          fillOpacity={0.22}
                        />
                        <Area
                          type="monotone"
                          dataKey="news"
                          stackId="1"
                          stroke={EDITORIAL_COLORS.news}
                          fill={EDITORIAL_COLORS.news}
                          fillOpacity={0.22}
                        />
                      </AreaChart>
                    </ChartContainer>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center text-sm text-muted-foreground">
                      归档满 2 期简报后，将自动展示各专栏每日精选配比走势。
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </section>
    </AnimatedContent>
  );
}
