import { Column, Row, Section, Text } from "@react-email/components";
import { EMAIL_THEME } from "../styles";

export interface DigestStatsProps {
  githubCount: number;
  aiCount: number;
  techCount: number;
  newsCount: number;
  totalTodayStars: number;
}

export function DigestStats({
  githubCount,
  aiCount,
  techCount,
  newsCount,
  totalTodayStars,
}: DigestStatsProps) {
  const stats = [
    {
      label: "开源项目",
      value: String(githubCount).padStart(2, "0"),
      accent: EMAIL_THEME.brand,
      bg: EMAIL_THEME.surfaceIndigo,
    },
    {
      label: "AI 前沿",
      value: String(aiCount).padStart(2, "0"),
      accent: EMAIL_THEME.emerald,
      bg: EMAIL_THEME.surfaceMint,
    },
    {
      label: "技术资讯",
      value: String(techCount).padStart(2, "0"),
      accent: EMAIL_THEME.sky,
      bg: EMAIL_THEME.surfaceSky,
    },
    {
      label: "全球时事",
      value: String(newsCount).padStart(2, "0"),
      accent: EMAIL_THEME.amber,
      bg: EMAIL_THEME.surfaceWarm,
    },
  ];

  return (
    <Section style={{ padding: "20px 32px 8px 32px" }}>
      <Row>
        {stats.map((stat, idx) => (
          <Column
            key={stat.label}
            width="25%"
            style={{
              paddingLeft: idx === 0 ? "0px" : "4px",
              paddingRight: idx === stats.length - 1 ? "0px" : "4px",
            }}
          >
            <div
              style={{
                backgroundColor: EMAIL_THEME.bg,
                border: `1px solid ${EMAIL_THEME.border}`,
                borderTop: `3px solid ${stat.accent}`,
                borderRadius: "10px",
                padding: "12px 10px",
                textAlign: "center",
              }}
            >
              <Text
                style={{
                  margin: "0 0 2px 0",
                  fontSize: "24px",
                  fontWeight: 800,
                  lineHeight: "1.15",
                  color: EMAIL_THEME.ink,
                  fontFamily: EMAIL_THEME.monoFamily,
                }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  margin: 0,
                  fontSize: "11px",
                  fontWeight: 600,
                  color: EMAIL_THEME.inkMuted,
                }}
              >
                {stat.label}
              </Text>
            </div>
          </Column>
        ))}
      </Row>

      {totalTodayStars > 0 && (
        <div
          style={{
            marginTop: "10px",
            padding: "8px 14px",
            backgroundColor: EMAIL_THEME.surfaceMint,
            border: "1px solid #A7F3D0",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <Text
            style={{
              margin: 0,
              fontSize: "12px",
              fontWeight: 700,
              color: EMAIL_THEME.emeraldDark,
            }}
          >
            今日上榜开源项目累计新增 +{totalTodayStars.toLocaleString("en-US")} Stars
          </Text>
        </div>
      )}
    </Section>
  );
}
