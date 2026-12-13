import { Section, Text } from "@react-email/components";
import type { TopHighlight } from "../../types";
import { EMAIL_THEME } from "../styles";
import { SectionTitle } from "./SectionTitle";

export interface DailyOverviewProps {
  editorLead: string;
  topHighlights?: TopHighlight[];
}

export function DailyOverview({ editorLead, topHighlights }: DailyOverviewProps) {
  return (
    <Section style={{ padding: "16px 32px 12px 32px" }}>
      <SectionTitle
        kicker="01 / EXECUTIVE SUMMARY"
        title="今日总览与核心看点"
        accentColor={EMAIL_THEME.brand}
      />

      <div
        style={{
          backgroundColor: EMAIL_THEME.bg,
          border: `1px solid ${EMAIL_THEME.border}`,
          borderRadius: "12px",
          padding: "16px 18px",
          marginBottom: topHighlights && topHighlights.length > 0 ? "14px" : "0px",
        }}
      >
        <Text
          style={{
            margin: 0,
            fontSize: "14.5px",
            lineHeight: "1.78",
            color: EMAIL_THEME.inkSecondary,
          }}
        >
          {editorLead}
        </Text>
      </div>

      {topHighlights && topHighlights.length > 0 && (
        <table
          role="presentation"
          width="100%"
          cellSpacing={0}
          cellPadding={0}
          style={{ borderCollapse: "collapse" }}
        >
          <tbody>
            {topHighlights.slice(0, 3).map((item, idx) => (
              <tr key={`${item.title}-${idx}`}>
                <td
                  style={{
                    padding: "10px 14px",
                    backgroundColor: EMAIL_THEME.surface,
                    border: `1px solid ${EMAIL_THEME.border}`,
                    borderLeft: `3px solid ${
                      idx === 0
                        ? EMAIL_THEME.brand
                        : idx === 1
                          ? EMAIL_THEME.emerald
                          : EMAIL_THEME.amber
                    }`,
                    borderRadius: "8px",
                    display: "block",
                    marginBottom: idx < topHighlights.length - 1 ? "8px" : "0px",
                  }}
                >
                  <div style={{ marginBottom: "3px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: "11px",
                        fontWeight: 800,
                        fontFamily: EMAIL_THEME.monoFamily,
                        color: EMAIL_THEME.brand,
                        marginRight: "8px",
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 700,
                        color: EMAIL_THEME.ink,
                      }}
                    >
                      {item.title}
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        marginLeft: "8px",
                        padding: "1px 7px",
                        borderRadius: "999px",
                        backgroundColor: EMAIL_THEME.surfaceSubtle,
                        color: EMAIL_THEME.inkMuted,
                        fontSize: "11px",
                        fontWeight: 600,
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                  <Text
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      lineHeight: "1.6",
                      color: EMAIL_THEME.inkMuted,
                    }}
                  >
                    {item.summary}
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Section>
  );
}
