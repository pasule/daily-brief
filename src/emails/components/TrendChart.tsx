import { Section, Text } from "@react-email/components";
import type { RepoTrendSeries, VerifiedGithubItem } from "../../types";
import { EMAIL_THEME, formatCompactNumber } from "../styles";

export interface TrendChartProps {
  github: VerifiedGithubItem[];
  counts: {
    github: number;
    ai: number;
    tech: number;
    news: number;
  };
  repoTrends?: RepoTrendSeries[];
}

export function TrendChart({ github, counts, repoTrends }: TrendChartProps) {
  const growingRepos = [...github]
    .filter((g) => (g.todayStars ?? 0) > 0)
    .sort((a, b) => (b.todayStars ?? 0) - (a.todayStars ?? 0))
    .slice(0, 5);

  const hasTodayStars = growingRepos.length > 0;
  const rankedGithub = hasTodayStars
    ? growingRepos
    : [...github]
        .filter((g) => (g.stars ?? 0) > 0)
        .sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
        .slice(0, 5);

  const maxMetric = Math.max(
    1,
    ...rankedGithub.map((g) => (hasTodayStars ? g.todayStars ?? 0 : g.stars ?? 0))
  );

  const totalItems = Math.max(
    1,
    counts.github + counts.ai + counts.tech + counts.news
  );
  const distribution = [
    { label: "GitHub 开源", count: counts.github, color: EMAIL_THEME.brand },
    { label: "AI 前沿", count: counts.ai, color: EMAIL_THEME.emerald },
    { label: "技术资讯", count: counts.tech, color: EMAIL_THEME.sky },
    { label: "全球时事", count: counts.news, color: EMAIL_THEME.amber },
  ].filter((d) => d.count > 0);

  const multiDayTrends = (repoTrends ?? []).filter((t) => t.points.length >= 2).slice(0, 2);

  return (
    <Section style={{ padding: "8px 32px 16px 32px" }}>
      {/* GitHub Horizontal Bar Chart */}
      {rankedGithub.length > 0 && (
        <div
          style={{
            backgroundColor: EMAIL_THEME.bg,
            border: `1px solid ${EMAIL_THEME.border}`,
            borderRadius: "12px",
            padding: "16px 18px",
            marginBottom: "12px",
          }}
        >
          <Text
            style={{
              margin: "0 0 2px 0",
              fontSize: "14px",
              fontWeight: 800,
              color: EMAIL_THEME.ink,
            }}
          >
            {hasTodayStars
              ? "GitHub 热门项目今日增长排行"
              : "GitHub 热门项目总 Star 排行"}
          </Text>
          <Text
            style={{
              margin: "0 0 12px 0",
              fontSize: "11.5px",
              color: EMAIL_THEME.inkMuted,
            }}
          >
            {hasTodayStars
              ? "横向柱状图 · 今日新增 Stars 对比"
              : "横向柱状图 · 累计 Stars 热度对比"}
          </Text>

          <table
            role="presentation"
            width="100%"
            cellSpacing={0}
            cellPadding={0}
            style={{ borderCollapse: "collapse" }}
          >
            <tbody>
              {rankedGithub.map((repo) => {
                const metric = hasTodayStars ? repo.todayStars ?? 0 : repo.stars ?? 0;
                const widthPct = Math.max(8, Math.round((metric / maxMetric) * 100));
                const shortName = repo.name.includes("/")
                  ? repo.name.split("/")[1] || repo.name
                  : repo.name;
                return (
                  <tr key={repo.itemId}>
                    <td
                      width="32%"
                      style={{
                        padding: "5px 10px 5px 0",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: EMAIL_THEME.inkSecondary,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                      }}
                    >
                      {shortName.length > 18 ? `${shortName.slice(0, 17)}…` : shortName}
                    </td>
                    <td width="48%" style={{ padding: "5px 8px 5px 0" }}>
                      <div
                        style={{
                          width: "100%",
                          backgroundColor: "#E2E8F0",
                          borderRadius: "999px",
                          height: "10px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: hasTodayStars
                              ? EMAIL_THEME.emerald
                              : EMAIL_THEME.brand,
                            height: "10px",
                            borderRadius: "999px",
                          }}
                        />
                      </div>
                    </td>
                    <td
                      width="20%"
                      align="right"
                      style={{
                        padding: "5px 0",
                        fontSize: "12px",
                        fontWeight: 700,
                        fontFamily: EMAIL_THEME.monoFamily,
                        color: hasTodayStars
                          ? EMAIL_THEME.emeraldDark
                          : EMAIL_THEME.brandDark,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {hasTodayStars
                        ? `+${metric.toLocaleString("en-US")}`
                        : `★ ${formatCompactNumber(metric)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Multi-Day 7-Day Star Trend Mini Column Chart (only rendered when D1 has >=2 days of snapshots) */}
      {multiDayTrends.length > 0 && (
        <div
          style={{
            backgroundColor: EMAIL_THEME.bg,
            border: `1px solid ${EMAIL_THEME.border}`,
            borderRadius: "12px",
            padding: "16px 18px",
            marginBottom: "12px",
          }}
        >
          <Text
            style={{
              margin: "0 0 2px 0",
              fontSize: "14px",
              fontWeight: 800,
              color: EMAIL_THEME.ink,
            }}
          >
            热门项目近 7 日 Star 增长趋势
          </Text>
          <Text
            style={{
              margin: "0 0 12px 0",
              fontSize: "11.5px",
              color: EMAIL_THEME.inkMuted,
            }}
          >
            基于 D1 每日真实快照记录 · 网页版可查看完整交互折线图
          </Text>
          {multiDayTrends.map((series) => {
            const maxVal = Math.max(
              1,
              ...series.points.map((p) => p.todayStars || p.stars)
            );
            return (
              <div key={series.repoName} style={{ marginBottom: "10px" }}>
                <Text
                  style={{
                    margin: "0 0 6px 0",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: EMAIL_THEME.ink,
                  }}
                >
                  {series.repoName}
                </Text>
                <table
                  role="presentation"
                  width="100%"
                  cellSpacing={0}
                  cellPadding={0}
                  style={{ borderCollapse: "collapse" }}
                >
                  <tbody>
                    <tr>
                      {series.points.map((pt) => {
                        const val = pt.todayStars || pt.stars;
                        const barHeight = Math.max(8, Math.round((val / maxVal) * 36));
                        return (
                          <td
                            key={pt.date}
                            align="center"
                            style={{ verticalAlign: "bottom", padding: "0 3px" }}
                          >
                            <div
                              style={{
                                fontSize: "10px",
                                fontFamily: EMAIL_THEME.monoFamily,
                                color: EMAIL_THEME.inkMuted,
                                marginBottom: "3px",
                              }}
                            >
                              {pt.todayStars > 0
                                ? `+${pt.todayStars}`
                                : formatCompactNumber(pt.stars)}
                            </div>
                            <div
                              style={{
                                height: `${barHeight}px`,
                                width: "20px",
                                margin: "0 auto",
                                backgroundColor: EMAIL_THEME.brand,
                                borderRadius: "4px 4px 0 0",
                              }}
                            />
                            <div
                              style={{
                                fontSize: "10px",
                                color: EMAIL_THEME.inkLight,
                                marginTop: "3px",
                              }}
                            >
                              {pt.date.slice(5)}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}

      {/* Segmented Category Distribution Bar */}
      {distribution.length > 0 && (
        <div
          style={{
            backgroundColor: EMAIL_THEME.bg,
            border: `1px solid ${EMAIL_THEME.border}`,
            borderRadius: "12px",
            padding: "14px 18px",
          }}
        >
          <Text
            style={{
              margin: "0 0 8px 0",
              fontSize: "13px",
              fontWeight: 800,
              color: EMAIL_THEME.ink,
            }}
          >
            今日资讯板块分布（共 {totalItems} 条精选）
          </Text>
          <table
            role="presentation"
            width="100%"
            cellSpacing={0}
            cellPadding={0}
            style={{
              borderCollapse: "collapse",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <tbody>
              <tr>
                {distribution.map((segment) => {
                  const pct = Math.round((segment.count / totalItems) * 100);
                  return (
                    <td
                      key={segment.label}
                      width={`${pct}%`}
                      style={{
                        height: "10px",
                        backgroundColor: segment.color,
                      }}
                    />
                  );
                })}
              </tr>
            </tbody>
          </table>
          <Text
            style={{
              margin: "8px 0 0 0",
              fontSize: "11.5px",
              color: EMAIL_THEME.inkMuted,
              lineHeight: "1.6",
            }}
          >
            {distribution.map((seg, i) => (
              <span key={seg.label} style={{ marginRight: i < distribution.length - 1 ? "12px" : "0px" }}>
                <span style={{ color: seg.color, fontWeight: 900 }}>● </span>
                {seg.label} {seg.count} ({Math.round((seg.count / totalItems) * 100)}%)
              </span>
            ))}
          </Text>
        </div>
      )}
    </Section>
  );
}
