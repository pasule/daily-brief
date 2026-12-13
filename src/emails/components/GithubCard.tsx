import { Column, Link, Row, Text } from "@react-email/components";
import type { VerifiedGithubItem } from "../../types";
import { EMAIL_THEME, formatCompactNumber } from "../styles";

export interface GithubCardProps {
  item: VerifiedGithubItem;
}

export function GithubCard({ item }: GithubCardProps) {
  return (
    <div
      style={{
        backgroundColor: EMAIL_THEME.surface,
        border: `1px solid ${EMAIL_THEME.border}`,
        borderRadius: "12px",
        padding: "18px 20px",
        marginBottom: "14px",
      }}
    >
      {/* Top Row: Repo Name + Today Stars Badge */}
      <Row style={{ marginBottom: "8px" }}>
        <Column align="left">
          <Link
            href={item.url}
            style={{
              fontSize: "17px",
              fontWeight: 800,
              color: EMAIL_THEME.ink,
              textDecoration: "none",
              wordBreak: "break-word",
            }}
          >
            {item.name}
          </Link>
        </Column>
        {item.todayStars !== undefined && (
          <Column align="right" style={{ whiteSpace: "nowrap" }}>
            <span
              style={{
                display: "inline-block",
                padding: "3px 10px",
                borderRadius: "999px",
                backgroundColor: EMAIL_THEME.surfaceMint,
                color: EMAIL_THEME.emeraldDark,
                fontSize: "12px",
                fontWeight: 700,
                fontFamily: EMAIL_THEME.monoFamily,
              }}
            >
              +{item.todayStars.toLocaleString("en-US")} Stars
            </span>
          </Column>
        )}
      </Row>

      <Text
        style={{
          margin: "0 0 12px 0",
          fontSize: "14px",
          fontWeight: 600,
          color: EMAIL_THEME.inkSecondary,
          lineHeight: "1.55",
        }}
      >
        {item.tagline}
      </Text>

      {/* Metrics Strip */}
      <table
        role="presentation"
        width="100%"
        cellSpacing={0}
        cellPadding={0}
        style={{
          borderCollapse: "collapse",
          backgroundColor: EMAIL_THEME.bg,
          border: `1px solid ${EMAIL_THEME.border}`,
          borderRadius: "8px",
          marginBottom: "12px",
        }}
      >
        <tbody>
          <tr>
            <td style={{ padding: "8px 10px", textAlign: "center", width: "25%" }}>
              <div style={{ fontSize: "10.5px", color: EMAIL_THEME.inkMuted }}>累计 Stars</div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 800,
                  color: EMAIL_THEME.ink,
                  fontFamily: EMAIL_THEME.monoFamily,
                }}
              >
                {item.stars !== undefined ? formatCompactNumber(item.stars) : "—"}
              </div>
            </td>
            <td
              style={{
                padding: "8px 10px",
                textAlign: "center",
                width: "25%",
                borderLeft: `1px solid ${EMAIL_THEME.border}`,
              }}
            >
              <div style={{ fontSize: "10.5px", color: EMAIL_THEME.inkMuted }}>
                {item.growthRate !== undefined ? "今日增长率" : "Forks"}
              </div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 800,
                  color:
                    item.growthRate !== undefined
                      ? EMAIL_THEME.emeraldDark
                      : EMAIL_THEME.ink,
                  fontFamily: EMAIL_THEME.monoFamily,
                }}
              >
                {item.growthRate !== undefined
                  ? `${item.growthRate}%`
                  : item.forks !== undefined
                    ? formatCompactNumber(item.forks)
                    : "—"}
              </div>
            </td>
            <td
              style={{
                padding: "8px 10px",
                textAlign: "center",
                width: "25%",
                borderLeft: `1px solid ${EMAIL_THEME.border}`,
              }}
            >
              <div style={{ fontSize: "10.5px", color: EMAIL_THEME.inkMuted }}>开发语言</div>
              <div style={{ fontSize: "13px", fontWeight: 700, color: EMAIL_THEME.brandDark }}>
                {item.language || "多语言"}
              </div>
            </td>
            <td
              style={{
                padding: "8px 10px",
                textAlign: "center",
                width: "25%",
                borderLeft: `1px solid ${EMAIL_THEME.border}`,
              }}
            >
              <div style={{ fontSize: "10.5px", color: EMAIL_THEME.inkMuted }}>开源协议</div>
              <div style={{ fontSize: "12.5px", fontWeight: 700, color: EMAIL_THEME.inkSecondary }}>
                {item.license || "详见仓库"}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Project Overview */}
      <Text
        style={{
          margin: "0 0 10px 0",
          fontSize: "14px",
          lineHeight: "1.75",
          color: EMAIL_THEME.inkSecondary,
        }}
      >
        <strong style={{ color: EMAIL_THEME.ink }}>项目亮点：</strong>
        {item.highlights}
      </Text>

      {/* Core Features */}
      {item.coreFeatures && item.coreFeatures.length > 0 && (
        <div style={{ marginBottom: "10px" }}>
          <Text
            style={{
              margin: "0 0 4px 0",
              fontSize: "12px",
              fontWeight: 700,
              color: EMAIL_THEME.ink,
            }}
          >
            核心功能
          </Text>
          <Text
            style={{
              margin: 0,
              fontSize: "13px",
              lineHeight: "1.65",
              color: EMAIL_THEME.inkSecondary,
            }}
          >
            {item.coreFeatures.join(" · ")}
          </Text>
        </div>
      )}

      {/* Use Cases & Dev Perspective */}
      {(item.useCases || item.devPerspective) && (
        <div
          style={{
            backgroundColor: EMAIL_THEME.surfaceIndigo,
            borderLeft: `3px solid ${EMAIL_THEME.brand}`,
            borderRadius: "0 8px 8px 0",
            padding: "10px 12px",
            marginBottom: "10px",
          }}
        >
          {item.useCases && (
            <Text
              style={{
                margin: item.devPerspective ? "0 0 6px 0" : "0",
                fontSize: "13px",
                lineHeight: "1.65",
                color: EMAIL_THEME.inkSecondary,
              }}
            >
              <strong style={{ color: EMAIL_THEME.ink }}>适用场景：</strong>
              {item.useCases}
            </Text>
          )}
          {item.devPerspective && (
            <Text
              style={{
                margin: 0,
                fontSize: "13px",
                lineHeight: "1.65",
                color: EMAIL_THEME.inkSecondary,
              }}
            >
              <strong style={{ color: EMAIL_THEME.brandDark }}>开发者视角：</strong>
              {item.devPerspective}
            </Text>
          )}
        </div>
      )}

      {item.whyTrending && (
        <Text
          style={{
            margin: "0 0 10px 0",
            fontSize: "12.5px",
            lineHeight: "1.6",
            color: EMAIL_THEME.inkMuted,
          }}
        >
          <strong style={{ color: EMAIL_THEME.inkSecondary }}>热度观察：</strong>
          {item.whyTrending}
        </Text>
      )}

      {/* Footer Tags + Links */}
      <Row style={{ marginTop: "6px" }}>
        <Column align="left">
          {item.tags.map((tag) => (
            <span
              key={tag}
              style={{
                display: "inline-block",
                padding: "2px 8px",
                marginRight: "6px",
                marginBottom: "4px",
                fontSize: "11px",
                fontWeight: 600,
                borderRadius: "999px",
                backgroundColor: EMAIL_THEME.surfaceIndigo,
                color: EMAIL_THEME.brandDark,
              }}
            >
              {tag}
            </span>
          ))}
        </Column>
        <Column align="right" style={{ whiteSpace: "nowrap" }}>
          <Link
            href={item.url}
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: EMAIL_THEME.brandDark,
              textDecoration: "none",
              marginRight: item.releaseUrl ? "10px" : "0px",
            }}
          >
            GitHub 仓库 →
          </Link>
          {item.releaseUrl && (
            <Link
              href={item.releaseUrl}
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: EMAIL_THEME.inkMuted,
                textDecoration: "none",
              }}
            >
              Releases
            </Link>
          )}
        </Column>
      </Row>
    </div>
  );
}
