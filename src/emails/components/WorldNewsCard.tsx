import { Column, Link, Row, Text } from "@react-email/components";
import type { VerifiedWorldNewsItem } from "../../types";
import { EMAIL_THEME } from "../styles";

export interface WorldNewsCardProps {
  item: VerifiedWorldNewsItem;
}

export function WorldNewsCard({ item }: WorldNewsCardProps) {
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
              backgroundColor: EMAIL_THEME.surfaceWarm,
              color: EMAIL_THEME.amberDark,
              fontSize: "11px",
              fontWeight: 700,
            }}
          >
            {item.subCategory}
          </span>
        )}
        <span style={{ fontSize: "12px", color: EMAIL_THEME.inkMuted }}>
          来源：{item.source}
          {item.locationTime ? ` · ${item.locationTime}` : ""}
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

      {item.stakeholders && item.stakeholders.length > 0 && (
        <Text
          style={{
            margin: "0 0 8px 0",
            fontSize: "12px",
            color: EMAIL_THEME.inkMuted,
          }}
        >
          <strong style={{ color: EMAIL_THEME.inkSecondary }}>相关方：</strong>
          {item.stakeholders.join(" / ")}
        </Text>
      )}

      {/* Confirmed Facts */}
      <Text
        style={{
          margin: "0 0 8px 0",
          fontSize: "14px",
          lineHeight: "1.75",
          color: EMAIL_THEME.inkSecondary,
        }}
      >
        <strong style={{ color: EMAIL_THEME.ink }}>已确认事实：</strong>
        {item.summary}
      </Text>

      {/* Background */}
      {item.background && (
        <Text
          style={{
            margin: "0 0 8px 0",
            fontSize: "13px",
            lineHeight: "1.65",
            color: EMAIL_THEME.inkMuted,
          }}
        >
          <strong style={{ color: EMAIL_THEME.inkSecondary }}>事件背景：</strong>
          {item.background}
        </Text>
      )}

      {/* Perspectives */}
      {item.perspectives && (
        <div
          style={{
            backgroundColor: EMAIL_THEME.bg,
            border: `1px solid ${EMAIL_THEME.border}`,
            borderRadius: "8px",
            padding: "8px 12px",
            marginBottom: "8px",
          }}
        >
          <Text
            style={{
              margin: 0,
              fontSize: "13px",
              lineHeight: "1.65",
              color: EMAIL_THEME.inkSecondary,
            }}
          >
            <strong style={{ color: EMAIL_THEME.ink }}>各方立场：</strong>
            {item.perspectives}
          </Text>
        </div>
      )}

      {/* AI Editorial Analysis */}
      <div
        style={{
          backgroundColor: EMAIL_THEME.surfaceWarm,
          borderLeft: `3px solid ${EMAIL_THEME.amber}`,
          borderRadius: "0 8px 8px 0",
          padding: "9px 12px",
          marginBottom: "10px",
        }}
      >
        <Text
          style={{
            margin: item.followUp ? "0 0 5px 0" : "0",
            fontSize: "13px",
            lineHeight: "1.65",
            color: EMAIL_THEME.inkSecondary,
          }}
        >
          <strong style={{ color: EMAIL_THEME.amberDark }}>AI 影响分析：</strong>
          {item.impact}
        </Text>
        {item.followUp && (
          <Text
            style={{
              margin: 0,
              fontSize: "12.5px",
              lineHeight: "1.6",
              color: EMAIL_THEME.inkSecondary,
            }}
          >
            <strong style={{ color: EMAIL_THEME.ink }}>后续关注：</strong>
            {item.followUp}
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
                backgroundColor: EMAIL_THEME.surfaceWarm,
                color: EMAIL_THEME.amberDark,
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
              color: EMAIL_THEME.amberDark,
              textDecoration: "none",
            }}
          >
            原始报道 →
          </Link>
        </Column>
      </Row>
    </div>
  );
}
