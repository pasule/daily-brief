import { Column, Link, Row, Text } from "@react-email/components";
import type { VerifiedTechItem } from "../../types";
import { EMAIL_THEME } from "../styles";

export interface TechNewsCardProps {
  item: VerifiedTechItem;
}

export function TechNewsCard({ item }: TechNewsCardProps) {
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
              backgroundColor: EMAIL_THEME.surfaceSky,
              color: EMAIL_THEME.skyDark,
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
            fontSize: "16px",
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

      <div
        style={{
          backgroundColor: EMAIL_THEME.surfaceSky,
          borderLeft: `3px solid ${EMAIL_THEME.sky}`,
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
          <strong style={{ color: EMAIL_THEME.skyDark }}>工程价值：</strong>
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
            <strong style={{ color: EMAIL_THEME.ink }}>实践建议：</strong>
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
                backgroundColor: EMAIL_THEME.surfaceSky,
                color: EMAIL_THEME.skyDark,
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
              color: EMAIL_THEME.skyDark,
              textDecoration: "none",
            }}
          >
            查看原文 →
          </Link>
        </Column>
      </Row>
    </div>
  );
}
