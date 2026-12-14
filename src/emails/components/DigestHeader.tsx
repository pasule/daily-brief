import { Column, Heading, Link, Row, Section, Text } from "@react-email/components";
import { EMAIL_THEME } from "../styles";

export interface DigestHeaderProps {
  siteTitle: string;
  siteSubtitle: string;
  digestDate: string;
  displayDate: string;
  issueNumber?: number;
  readTimeMinutes?: number;
  headline: string;
  permalink: string;
  hasGithub: boolean;
  hasAi: boolean;
  hasTech: boolean;
  hasNews: boolean;
  hasDeepDive: boolean;
  hasStudy?: boolean;
}

export function DigestHeader({
  siteTitle,
  siteSubtitle,
  digestDate,
  displayDate,
  issueNumber,
  readTimeMinutes,
  headline,
  permalink,
  hasGithub,
  hasAi,
  hasTech,
  hasNews,
  hasDeepDive,
  hasStudy = false,
}: DigestHeaderProps) {
  const issueLabel = issueNumber
    ? `NO. ${String(issueNumber).padStart(3, "0")}`
    : digestDate.replace(/-/g, ".");

  const tocItems = [
    hasGithub ? { label: "GitHub 热门", href: `${permalink}#sec-github` } : null,
    hasAi ? { label: "AI 前沿", href: `${permalink}#sec-ai` } : null,
    hasTech ? { label: "技术资讯", href: `${permalink}#sec-tech` } : null,
    hasNews ? { label: "全球时事", href: `${permalink}#sec-news` } : null,
    hasDeepDive ? { label: "深度解读", href: `${permalink}#sec-deep-dive` } : null,
    hasStudy ? { label: "力扣与 Java 八股", href: `${permalink}#sec-study` } : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item));

  return (
    <Section
      style={{
        backgroundColor: EMAIL_THEME.darkBg,
        padding: "28px 32px 24px 32px",
        color: EMAIL_THEME.darkInk,
        borderBottom: `3px solid ${EMAIL_THEME.brand}`,
      }}
    >
      <Row style={{ marginBottom: "10px" }}>
        <Column align="left">
          <Text
            style={{
              margin: 0,
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#A5B4FC",
            }}
          >
            DAILY INTELLIGENCE · {issueLabel} · {digestDate.replace(/-/g, ".")}
          </Text>
        </Column>
        <Column align="right">
          <Text
            style={{
              margin: 0,
              fontSize: "11px",
              fontWeight: 600,
              color: EMAIL_THEME.inkLight,
            }}
          >
            {readTimeMinutes ? `预计阅读 ${readTimeMinutes} 分钟` : displayDate}
          </Text>
        </Column>
      </Row>

      <Heading
        as="h1"
        style={{
          margin: "0 0 10px 0",
          fontSize: "26px",
          lineHeight: "1.35",
          fontWeight: 800,
          color: "#FFFFFF",
          letterSpacing: "-0.02em",
        }}
      >
        {headline}
      </Heading>

      <Text
        style={{
          margin: "0 0 16px 0",
          fontSize: "13px",
          color: EMAIL_THEME.darkMuted,
          lineHeight: "1.5",
        }}
      >
        {siteTitle} · {displayDate} · {siteSubtitle}
      </Text>

      {tocItems.length > 0 && (
        <Text
          style={{
            margin: 0,
            fontSize: "12px",
            lineHeight: "1.8",
            color: EMAIL_THEME.inkLight,
          }}
        >
          <span style={{ color: "#94A3B8", marginRight: "8px", fontWeight: 600 }}>
            快速定位：
          </span>
          {tocItems.map((item, idx) => (
            <span key={item.label}>
              <Link
                href={item.href}
                style={{
                  color: "#E2E8F0",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                {item.label}
              </Link>
              {idx < tocItems.length - 1 ? (
                <span style={{ color: "#475569", margin: "0 7px" }}>·</span>
              ) : null}
            </span>
          ))}
        </Text>
      )}
    </Section>
  );
}
