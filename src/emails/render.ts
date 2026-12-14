import { render } from "@react-email/render";
import { createElement } from "react";
import type { DigestContent, RepoTrendSeries } from "../types";
import { DailyBriefEmail } from "./DailyBriefEmail";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export interface RenderDigestEmailOptions {
  siteTitle: string;
  siteSubtitle: string;
  siteUrl: string;
  repoTrends?: RepoTrendSeries[];
}

function buildPlainTextDigest(
  content: DigestContent,
  options: RenderDigestEmailOptions
): string {
  const cleanSiteUrl = options.siteUrl.replace(/\/+$/, "");
  const permalink = `${cleanSiteUrl}/digest/${content.digestDate}`;
  const archiveUrl = `${cleanSiteUrl}/archive`;
  const techItems = content.tech ?? [];

  const textLines: string[] = [
    `${options.siteTitle}${content.issueNumber ? ` NO.${String(content.issueNumber).padStart(3, "0")}` : ""} — ${content.displayDate}`,
    content.headline,
    "=".repeat(52),
    "",
    "【01. 今日总览】",
    content.editorLead,
    "",
  ];

  if (content.topHighlights && content.topHighlights.length > 0) {
    textLines.push("【今日核心看点 TOP 3】");
    content.topHighlights.forEach((h, idx) => {
      textLines.push(`0${idx + 1}. [${h.category}] ${h.title} — ${h.summary}`);
    });
    textLines.push("");
  }

  if (content.github.length > 0) {
    textLines.push("【02. GitHub 热门项目】", "");
    content.github.forEach((item, idx) => {
      const stats = [
        item.language,
        item.stars !== undefined ? `Stars: ${item.stars.toLocaleString("en-US")}` : undefined,
        item.todayStars !== undefined ? `今日 +${item.todayStars.toLocaleString("en-US")}` : undefined,
        item.growthRate !== undefined ? `增长率 ${item.growthRate}%` : undefined,
        item.license ? `License: ${item.license}` : undefined,
      ]
        .filter(Boolean)
        .join(" | ");
      textLines.push(`${idx + 1}. ${item.name}${stats ? ` (${stats})` : ""}`);
      textLines.push(`   定位：${item.tagline}`);
      textLines.push(`   亮点：${item.highlights}`);
      if (item.coreFeatures?.length) {
        textLines.push(`   功能：${item.coreFeatures.join(" · ")}`);
      }
      if (item.devPerspective) {
        textLines.push(`   开发者视角：${item.devPerspective}`);
      }
      textLines.push(`   仓库：${item.url}`);
      textLines.push("");
    });
  }

  if (content.ai.length > 0) {
    textLines.push("【03. AI 前沿动态】", "");
    content.ai.forEach((item, idx) => {
      textLines.push(`${idx + 1}. ${item.title} [${item.source}]`);
      textLines.push(`   概述：${item.summary}`);
      if (item.keyMetrics?.length) {
        textLines.push(
          `   参数：${item.keyMetrics.map((m) => `${m.label}: ${m.value}`).join(" | ")}`
        );
      }
      textLines.push(`   行业影响：${item.impact}`);
      if (item.devFocus) {
        textLines.push(`   开发者关注：${item.devFocus}`);
      }
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  if (techItems.length > 0) {
    textLines.push("【04. 技术资讯与工程生态】", "");
    techItems.forEach((item, idx) => {
      textLines.push(`${idx + 1}. ${item.title} [${item.source}]`);
      textLines.push(`   概述：${item.summary}`);
      textLines.push(`   工程价值：${item.impact}`);
      if (item.devFocus) {
        textLines.push(`   实践建议：${item.devFocus}`);
      }
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  if (content.news.length > 0) {
    textLines.push("【05. 全球时事与科技政策】", "");
    content.news.forEach((item, idx) => {
      textLines.push(`${idx + 1}. ${item.title} [${item.source}]`);
      textLines.push(`   已确认事实：${item.summary}`);
      if (item.perspectives) {
        textLines.push(`   各方立场：${item.perspectives}`);
      }
      textLines.push(`   AI 分析：${item.impact}`);
      if (item.followUp) {
        textLines.push(`   后续关注：${item.followUp}`);
      }
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  if (content.deepDive) {
    textLines.push("【06. 今日深度解读】", "");
    textLines.push(content.deepDive.title);
    textLines.push(content.deepDive.summary);
    if (content.deepDive.timeline.length > 0) {
      textLines.push("时间线：");
      for (const step of content.deepDive.timeline) {
        textLines.push(`  - [${step.date}] ${step.event}`);
      }
    }
    textLines.push(`深度结论：${content.deepDive.takeaway}`);
    textLines.push("");
  }

  if (content.studyModule) {
    textLines.push(
      `【07. 力扣 Hot 100（每日 2 题）与 Java 后端知识点 · ${content.studyModule.dayLabel}】`,
      ""
    );
    for (const p of content.studyModule.leetcode) {
      textLines.push(
        `[力扣 #${p.number}] ${p.title} (${p.difficulty} · ${p.topic})`
      );
      textLines.push(`   题意：${p.prompt}`);
      textLines.push(
        `   思路：${p.approach}（时间 ${p.timeComplexity} / 空间 ${p.spaceComplexity}）`
      );
      textLines.push(`   避坑：${p.pitfalls}`);
      textLines.push(`   题目链接：${p.url}`);
      textLines.push("");
    }
    for (const j of content.studyModule.javaTopics) {
      textLines.push(`[${j.domain} · ${j.frequency}] ${j.title}`);
      textLines.push(`   核心原理：${j.corePrinciple}`);
      for (const pt of j.keyPoints) {
        textLines.push(`   - ${pt}`);
      }
      if (j.interviewQAs[0]) {
        textLines.push(`   高频面试：${j.interviewQAs[0].q}`);
        textLines.push(`   参考答法：${j.interviewQAs[0].a}`);
      }
      textLines.push("");
    }
  }

  textLines.push(
    "【主编洞察】",
    content.dailyTakeaway,
    "",
    "-".repeat(52),
    `网页交互看板：${permalink}`,
    `历史归档：${archiveUrl}`
  );

  return textLines.join("\n");
}

export async function renderDigestEmail(
  content: DigestContent,
  options: RenderDigestEmailOptions
): Promise<RenderedEmail> {
  const subject = `[${options.siteTitle}] ${content.digestDate} · ${content.headline}`;

  const html = await render(
    createElement(DailyBriefEmail, {
      content,
      siteTitle: options.siteTitle,
      siteSubtitle: options.siteSubtitle,
      siteUrl: options.siteUrl,
      repoTrends: options.repoTrends,
    })
  );

  const text = buildPlainTextDigest(content, options);

  return {
    subject,
    html,
    text,
  };
}
