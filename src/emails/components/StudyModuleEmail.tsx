import { Link, Section, Text } from "@react-email/components";
import type { DailyStudyModule } from "../../types";
import { EMAIL_THEME } from "../styles";
import { SectionTitle } from "./SectionTitle";

export interface StudyModuleEmailProps {
  studyModule: DailyStudyModule;
  studyUrl: string;
}

function getDifficultyColor(diff: "简单" | "中等" | "困难") {
  if (diff === "简单") {
    return { bg: EMAIL_THEME.surfaceMint, fg: EMAIL_THEME.emeraldDark };
  }
  if (diff === "困难") {
    return { bg: "#FBECE9", fg: "#8F3023" };
  }
  return { bg: EMAIL_THEME.surfaceWarm, fg: EMAIL_THEME.amberDark };
}

export function StudyModuleEmail({
  studyModule,
  studyUrl,
}: StudyModuleEmailProps) {
  return (
    <Section style={{ padding: "12px 32px 8px 32px" }}>
      <SectionTitle
        kicker="07 / DAILY PRACTICE & JAVA"
        title="力扣 Hot 100（每日 2 题）与 Java 后端核心知识"
        subtitle={studyModule.dayLabel}
        accentColor="#A63D2F"
      />

      {/* Part A: LeetCode Hot 100 */}
      <Text
        style={{
          margin: "0 0 10px 0",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: EMAIL_THEME.brandDark,
          textTransform: "uppercase",
        }}
      >
        ▸ 力扣 HOT 100 · 今日 2 道算法题
      </Text>

      {studyModule.leetcode.map((problem) => {
        const badge = getDifficultyColor(problem.difficulty);
        return (
          <Section
            key={problem.number}
            style={{
              backgroundColor: EMAIL_THEME.surface,
              border: `1px solid ${EMAIL_THEME.border}`,
              borderLeft: `3px solid ${EMAIL_THEME.brand}`,
              borderRadius: "8px",
              padding: "14px 16px",
              marginBottom: "12px",
            }}
          >
            <Text style={{ margin: "0 0 6px 0", fontSize: "12px" }}>
              <span
                style={{
                  fontFamily: EMAIL_THEME.monoFamily,
                  fontWeight: 700,
                  color: EMAIL_THEME.brand,
                  marginRight: "8px",
                }}
              >
                Hot #{problem.hotIndex} · LC {problem.number}
              </span>
              <span
                style={{
                  backgroundColor: badge.bg,
                  color: badge.fg,
                  padding: "2px 7px",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: 700,
                  marginRight: "6px",
                }}
              >
                {problem.difficulty}
              </span>
              <span
                style={{
                  backgroundColor: EMAIL_THEME.surfaceSubtle,
                  color: EMAIL_THEME.inkMuted,
                  padding: "2px 7px",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: 600,
                }}
              >
                {problem.topic}
              </span>
            </Text>

            <Text
              style={{
                margin: "0 0 6px 0",
                fontSize: "15px",
                fontWeight: 700,
                lineHeight: "1.4",
              }}
            >
              <Link
                href={problem.url}
                style={{ color: EMAIL_THEME.ink, textDecoration: "none" }}
              >
                {problem.title} →
              </Link>
            </Text>

            <Text
              style={{
                margin: "0 0 8px 0",
                fontSize: "13px",
                lineHeight: "1.65",
                color: EMAIL_THEME.inkSecondary,
              }}
            >
              <strong>题意：</strong>
              {problem.prompt}
            </Text>

            <Text
              style={{
                margin: "0 0 6px 0",
                fontSize: "13px",
                lineHeight: "1.65",
                color: EMAIL_THEME.ink,
                backgroundColor: EMAIL_THEME.surfaceIndigo,
                padding: "8px 10px",
                borderRadius: "6px",
              }}
            >
              <strong>最优思路：</strong>
              {problem.approach}（时间 {problem.timeComplexity} · 空间{" "}
              {problem.spaceComplexity}）
            </Text>

            <Text
              style={{
                margin: "0",
                fontSize: "12px",
                lineHeight: "1.6",
                color: EMAIL_THEME.inkMuted,
              }}
            >
              <strong>避坑提示：</strong>
              {problem.pitfalls}
              {problem.interviewTip ? ` ｜ 面试追问：${problem.interviewTip}` : ""}
            </Text>
          </Section>
        );
      })}

      {/* Part B: Java Backend Knowledge */}
      <Text
        style={{
          margin: "16px 0 10px 0",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "#8F3023",
          textTransform: "uppercase",
        }}
      >
        ▸ JAVA 后端开发核心知识（10 大专题轮播）
      </Text>

      {studyModule.javaTopics.map((topic) => (
        <Section
          key={topic.id}
          style={{
            backgroundColor: EMAIL_THEME.surface,
            border: `1px solid ${EMAIL_THEME.border}`,
            borderLeft: "3px solid #A63D2F",
            borderRadius: "8px",
            padding: "14px 16px",
            marginBottom: "12px",
          }}
        >
          <Text style={{ margin: "0 0 6px 0", fontSize: "11px" }}>
            <span
              style={{
                backgroundColor: "#FBECE9",
                color: "#8F3023",
                padding: "2px 7px",
                borderRadius: "4px",
                fontWeight: 700,
                marginRight: "6px",
              }}
            >
              {topic.domain}
            </span>
            <span
              style={{
                backgroundColor: EMAIL_THEME.surfaceSubtle,
                color: EMAIL_THEME.inkMuted,
                padding: "2px 7px",
                borderRadius: "4px",
                fontWeight: 600,
              }}
            >
              {topic.frequency}
            </span>
          </Text>

          <Text
            style={{
              margin: "0 0 6px 0",
              fontSize: "15px",
              fontWeight: 700,
              color: EMAIL_THEME.ink,
              lineHeight: "1.4",
            }}
          >
            {topic.title}
          </Text>

          <Text
            style={{
              margin: "0 0 8px 0",
              fontSize: "13px",
              lineHeight: "1.65",
              color: EMAIL_THEME.inkSecondary,
            }}
          >
            {topic.corePrinciple}
          </Text>

          {topic.keyPoints.slice(0, 3).map((pt, idx) => (
            <Text
              key={`${topic.id}-pt-${idx}`}
              style={{
                margin: "0 0 4px 0",
                fontSize: "12.5px",
                lineHeight: "1.6",
                color: EMAIL_THEME.ink,
              }}
            >
              • {pt}
            </Text>
          ))}

          {topic.interviewQAs[0] && (
            <Text
              style={{
                margin: "8px 0 0 0",
                fontSize: "12.5px",
                lineHeight: "1.6",
                color: EMAIL_THEME.inkSecondary,
                backgroundColor: EMAIL_THEME.surfaceWarm,
                padding: "8px 10px",
                borderRadius: "6px",
              }}
            >
              <strong>高频面试问：</strong>
              {topic.interviewQAs[0].q}
              <br />
              <strong>参考答法：</strong>
              {topic.interviewQAs[0].a}
            </Text>
          )}
        </Section>
      ))}

      <Text
        style={{
          margin: "4px 0 0 0",
          fontSize: "12px",
          color: EMAIL_THEME.inkMuted,
          textAlign: "right",
        }}
      >
        <Link
          href={studyUrl}
          style={{ color: "#A63D2F", fontWeight: 700, textDecoration: "none" }}
        >
          打开网页版查看 Java 参考代码、Hot 100 打卡进度与全部 10 大专题知识库 →
        </Link>
      </Text>
    </Section>
  );
}
