import { Heading, Link, Section, Text } from "@react-email/components";
import type { VerifiedDeepDive } from "../../types";
import { EMAIL_THEME } from "../styles";
import { SectionTitle } from "./SectionTitle";

export interface TimelineProps {
  deepDive: VerifiedDeepDive;
}

export function Timeline({ deepDive }: TimelineProps) {
  return (
    <Section style={{ padding: "12px 32px 16px 32px" }}>
      <SectionTitle
        kicker="06 / DEEP DIVE"
        title="今日深度解读"
        subtitle={deepDive.category}
        accentColor={EMAIL_THEME.brand}
      />

      <div
        style={{
          backgroundColor: EMAIL_THEME.bg,
          border: `1px solid ${EMAIL_THEME.border}`,
          borderRadius: "12px",
          padding: "20px 22px",
        }}
      >
        <Heading
          as="h3"
          style={{
            margin: "0 0 10px 0",
            fontSize: "18px",
            fontWeight: 800,
            color: EMAIL_THEME.ink,
            lineHeight: "1.4",
          }}
        >
          {deepDive.title}
        </Heading>

        <Text
          style={{
            margin: "0 0 14px 0",
            fontSize: "14px",
            lineHeight: "1.78",
            color: EMAIL_THEME.inkSecondary,
          }}
        >
          {deepDive.summary}
        </Text>

        {/* Event Timeline */}
        {deepDive.timeline.length > 0 && (
          <div style={{ marginBottom: "14px" }}>
            <Text
              style={{
                margin: "0 0 8px 0",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: EMAIL_THEME.brandDark,
              }}
            >
              事件脉络时间线 · TIMELINE
            </Text>
            <table
              role="presentation"
              width="100%"
              cellSpacing={0}
              cellPadding={0}
              style={{ borderCollapse: "collapse" }}
            >
              <tbody>
                {deepDive.timeline.map((step, idx) => (
                  <tr key={`${step.date}-${idx}`}>
                    <td
                      width="18"
                      style={{
                        verticalAlign: "top",
                        paddingTop: "5px",
                      }}
                    >
                      <div
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "999px",
                          backgroundColor: EMAIL_THEME.brand,
                        }}
                      />
                    </td>
                    <td
                      style={{
                        paddingBottom: idx < deepDive.timeline.length - 1 ? "10px" : "0px",
                        borderLeft:
                          idx < deepDive.timeline.length - 1
                            ? `1px solid ${EMAIL_THEME.border}`
                            : "none",
                        paddingLeft: "10px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 700,
                          color: EMAIL_THEME.brandDark,
                          marginBottom: "2px",
                        }}
                      >
                        {step.date}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          lineHeight: "1.6",
                          color: EMAIL_THEME.inkSecondary,
                        }}
                      >
                        {step.event}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Multi-angle Analysis */}
        {deepDive.keyAngles.length > 0 && (
          <div style={{ marginBottom: "14px" }}>
            <Text
              style={{
                margin: "0 0 8px 0",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: EMAIL_THEME.ink,
              }}
            >
              多维度拆解
            </Text>
            {deepDive.keyAngles.map((item, idx) => (
              <div
                key={`${item.angle}-${idx}`}
                style={{
                  backgroundColor: EMAIL_THEME.surface,
                  border: `1px solid ${EMAIL_THEME.border}`,
                  borderRadius: "8px",
                  padding: "10px 12px",
                  marginBottom: idx < deepDive.keyAngles.length - 1 ? "8px" : "0px",
                }}
              >
                <div
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 800,
                    color: EMAIL_THEME.ink,
                    marginBottom: "3px",
                  }}
                >
                  {item.angle}
                </div>
                <div
                  style={{
                    fontSize: "13px",
                    lineHeight: "1.65",
                    color: EMAIL_THEME.inkSecondary,
                  }}
                >
                  {item.detail}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Deep Dive Takeaway */}
        <div
          style={{
            backgroundColor: EMAIL_THEME.surfaceIndigo,
            borderLeft: `3px solid ${EMAIL_THEME.brand}`,
            borderRadius: "0 8px 8px 0",
            padding: "10px 14px",
          }}
        >
          <Text
            style={{
              margin: 0,
              fontSize: "13.5px",
              lineHeight: "1.7",
              color: EMAIL_THEME.ink,
            }}
          >
            <strong>深度结论：</strong>
            {deepDive.takeaway}
          </Text>
        </div>

        {deepDive.sourceUrl && (
          <Text style={{ margin: "10px 0 0 0", fontSize: "12px" }}>
            <Link
              href={deepDive.sourceUrl}
              style={{
                color: EMAIL_THEME.brandDark,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              延伸阅读（{deepDive.sourceName || "原始来源"}） →
            </Link>
          </Text>
        )}
      </div>
    </Section>
  );
}
