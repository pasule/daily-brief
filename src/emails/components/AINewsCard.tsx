import { Column, Link, Row, Text } from "@react-email/components";
import type { VerifiedAiItem } from "../../types";
import { EMAIL_THEME } from "../styles";

export interface AINewsCardProps {
  item: VerifiedAiItem;
}

export function AINewsCard({ item }: AINewsCardProps) {
  return (
    <div
      style={{
        backgroundColor: EMAIL_THEME.surface,
        border: `1px solid ${EMAIL_THEME.border}`,
        borderRadius: "12px",
        padding: "16px 20px",
        marginBottom: "14px",
      }}
    >
      <div style={{ marginBottom: "6px" }}>
        {item.subCategory && (
          <span
            style={{
              display: "inline-block",
              padding: "2px 8px",
              marginRight: "8px",
              borderRadius: "6px",
              backgroundColor: EMAIL_THEME.surfaceMint,
              color: EMAIL_THEME.emeraldDark,
              fontSize: "11px",
              fontWeight: 700,
            }}
          >
            {item.subCategory}
          </span>
        )}
        <span style={{ fontSize: "12px", color: EMAIL_THEME.inkMuted }}>
          来源：{item.source}
        </span>
      </div>

      <div style={{ marginBottom: "8px" }}>
        <Link
          href={item.url}
          style={{
            fontSize: "16.5px",
            fontWeight: 800,
            color: EMAIL_THEME.ink,
            textDecoration: "none",
            lineHeight: "1.45",
          }}
        >
          {item.title}
        </Link>
      </div>

      <Text
        style={{
          margin: "0 0 10px 0",
          fontSize: "14px",
          lineHeight: "1.75",
          color: EMAIL_THEME.inkSecondary,
        }}
      >
        {item.summary}
      </Text>

      {/* Optional Key Metrics Table (only when grounded in real facts) */}
      {item.keyMetrics && item.keyMetrics.length > 0 && (
        <table
          role="presentation"
          width="100%"
          cellSpacing={0}
          cellPadding={0}
          style={{
            borderCollapse: "collapse",
            marginBottom: "10px",
            border: `1px solid ${EMAIL_THEME.border}`,
            borderRadius: "8px",
          }}
        >
          <tbody>
            {item.keyMetrics.map((metric, idx) => (
              <tr
                key={`${metric.label}-${idx}`}
                style={{
                  backgroundColor: idx % 2 === 0 ? EMAIL_THEME.bg : EMAIL_THEME.surface,
                }}
              >
                <td
                  width="36%"
                  style={{
                    padding: "6px 10px",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: EMAIL_THEME.inkMuted,
                    borderBottom:
                      idx < (item.keyMetrics?.length ?? 0) - 1
                        ? `1px solid ${EMAIL_THEME.border}`
                        : "none",
                  }}
                >
                  {metric.label}
                </td>
                <td
                  style={{
                    padding: "6px 10px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    color: EMAIL_THEME.ink,
                    borderBottom:
                      idx < (item.keyMetrics?.length ?? 0) - 1
                        ? `1px solid ${EMAIL_THEME.border}`
                        : "none",
                  }}
                >
                  {metric.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {item.improvements && (
        <Text
          style={{
            margin: "0 0 8px 0",
            fontSize: "13px",
            lineHeight: "1.65",
            color: EMAIL_THEME.inkSecondary,
          }}
        >
          <strong style={{ color: EMAIL_THEME.ink }}>核心演进：</strong>
          {item.improvements}
        </Text>
      )}

      <div
        style={{
          backgroundColor: EMAIL_THEME.surfaceMint,
          borderLeft: `3px solid ${EMAIL_THEME.emerald}`,
          borderRadius: "0 8px 8px 0",
          padding: "9px 12px",
          marginBottom: "10px",
        }}
      >
        <Text
          style={{
            margin: item.devFocus ? "0 0 5px 0" : "0",
            fontSize: "13px",
            lineHeight: "1.65",
            color: EMAIL_THEME.inkSecondary,
          }}
        >
          <strong style={{ color: EMAIL_THEME.emeraldDark }}>行业影响：</strong>
          {item.impact}
        </Text>
        {item.devFocus && (
          <Text
            style={{
              margin: 0,
              fontSize: "13px",
              lineHeight: "1.65",
              color: EMAIL_THEME.inkSecondary,
            }}
          >
            <strong style={{ color: EMAIL_THEME.ink }}>开发者关注：</strong>
            {item.devFocus}
          </Text>
        )}
      </div>

      <Row>
        <Column align="left">
          {item.tags.map((tag) => (
            <span
              key={tag}
              style={{
                display: "inline-block",
                padding: "2px 8px",
                marginRight: "6px",
                fontSize: "11px",
                fontWeight: 600,
                borderRadius: "999px",
                backgroundColor: EMAIL_THEME.surfaceMint,
                color: EMAIL_THEME.emeraldDark,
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
              color: EMAIL_THEME.emeraldDark,
              textDecoration: "none",
            }}
          >
            阅读原文 →
          </Link>
        </Column>
      </Row>
    </div>
  );
}
