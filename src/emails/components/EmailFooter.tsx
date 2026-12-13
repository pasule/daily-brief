import { Hr, Link, Section, Text } from "@react-email/components";
import { EMAIL_THEME } from "../styles";

export interface EmailFooterProps {
  dailyTakeaway: string;
  sourceList?: string[];
  generatedAt: string;
  permalink: string;
  archiveUrl: string;
  insightsUrl: string;
}

export function EmailFooter({
  dailyTakeaway,
  sourceList,
  generatedAt,
  permalink,
  archiveUrl,
  insightsUrl,
}: EmailFooterProps) {
  return (
    <>
      {/* Daily Takeaway Banner */}
      <Section style={{ padding: "8px 32px 24px 32px" }}>
        <div
          style={{
            backgroundColor: EMAIL_THEME.darkBg,
            color: EMAIL_THEME.darkInk,
            borderRadius: "12px",
            padding: "20px 22px",
            borderLeft: `4px solid ${EMAIL_THEME.brand}`,
          }}
        >
          <Text
            style={{
              margin: "0 0 6px 0",
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: "#A5B4FC",
              textTransform: "uppercase",
            }}
          >
            主编洞察 · DAILY TAKEAWAY
          </Text>
          <Text
            style={{
              margin: 0,
              fontSize: "14px",
              lineHeight: "1.78",
              color: "#E2E8F0",
            }}
          >
            {dailyTakeaway}
          </Text>
        </div>
      </Section>

      {/* Footer Meta & Links */}
      <Section
        style={{
          backgroundColor: EMAIL_THEME.bg,
          borderTop: `1px solid ${EMAIL_THEME.border}`,
          padding: "20px 32px 26px 32px",
          textAlign: "center",
        }}
      >
        <Text style={{ margin: "0 0 10px 0", fontSize: "13px" }}>
          <Link
            href={permalink}
            style={{
              color: EMAIL_THEME.brandDark,
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            打开网页交互看板 →
          </Link>
          <span style={{ color: EMAIL_THEME.inkLight, margin: "0 8px" }}>·</span>
          <Link
            href={archiveUrl}
            style={{
              color: EMAIL_THEME.inkSecondary,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            浏览历史归档
          </Link>
          <span style={{ color: EMAIL_THEME.inkLight, margin: "0 8px" }}>·</span>
          <Link
            href={insightsUrl}
            style={{
              color: EMAIL_THEME.inkSecondary,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            数据趋势洞察
          </Link>
        </Text>

        {sourceList && sourceList.length > 0 && (
          <Text
            style={{
              margin: "0 0 8px 0",
              fontSize: "11.5px",
              lineHeight: "1.6",
              color: EMAIL_THEME.inkMuted,
            }}
          >
            本期数据来源：{sourceList.join(" · ")}
          </Text>
        )}

        <Hr style={{ borderColor: EMAIL_THEME.border, margin: "12px 0" }} />

        <Text
          style={{
            margin: 0,
            fontSize: "11px",
            color: EMAIL_THEME.inkLight,
            lineHeight: "1.6",
          }}
        >
          生成时间：{generatedAt.replace("T", " ").slice(0, 19)} UTC · 由 Cloudflare Workers + Workflows + D1 + React Email 自动构建并投递
        </Text>
      </Section>
    </>
  );
}
