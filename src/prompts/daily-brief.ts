import { COLLECTOR_LIMITS } from "../config/sources";
import type { RawItem } from "../types";
import { truncate } from "../utils/text";

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

function formatCandidateList(items: RawItem[]): string {
  if (items.length === 0) return "（今日暂无候选条目）";

  return items
    .map((item) => {
      const metaParts: string[] = [`来源: ${item.source}`];
      if (item.meta?.stars !== undefined) metaParts.push(`Stars: ${item.meta.stars}`);
      if (item.meta?.todayStars !== undefined) {
        metaParts.push(`今日新增: +${item.meta.todayStars}`);
      }
      if (item.meta?.language) metaParts.push(`语言: ${item.meta.language}`);
      if (item.meta?.upvotes !== undefined) metaParts.push(`Upvotes: ${item.meta.upvotes}`);
      if (item.meta?.points !== undefined) metaParts.push(`HN Points: ${item.meta.points}`);

      return [
        `- [${item.id}] ${item.title}`,
        `  元数据: ${metaParts.join(" | ")}`,
        `  摘要: ${truncate(item.summary, 280)}`,
      ].join("\n");
    })
    .join("\n");
}

export function buildEditorialMessages(params: {
  displayDate: string;
  github: RawItem[];
  ai: RawItem[];
  news: RawItem[];
}): ChatMessage[] {
  const { targetOutputPerCategory } = COLLECTOR_LIMITS;

  const systemPrompt = [
    "你是一位资深的科技与商业早报主编（风格类似专业财经科技简报：克制、凝练、高信息密度、拒绝标题党与空话套话）。",
    "你的任务是从今日采集的三个板块候选中，完成去重聚类、优中选优，并撰写成一篇结构清晰、可直接阅读的中文每日热点简报。",
    "",
    "必须严格遵守以下规则：",
    "1. 【严禁编造】每一条入选内容都必须对应候选列表里真实存在的 itemId；所有事实、数据、项目用途必须严格基于候选素材，绝不臆造未提及的数字或细节。",
    "2. 【事件聚类】如果多条候选报道的是同一件事，只选信息最全、来源最权威的一条 itemId 入选，并在摘要中综合提炼，避免重复。",
    "3. 【语言规范】全程使用流畅自然的简体中文撰写（专有名词、项目名、模型名保留英文原名）；英文新闻标题必须翻译并改写为地道的新闻短标题。",
    "4. 【信息密度】每条摘要 2~3 句话说清核心事实；impact/highlights 字段用 1~2 句话给出真正有价值的背景判断或开发者/行业影响，不要复述标题。",
    `5. 【精选数量】GitHub 板块选 ${Math.min(targetOutputPerCategory.github, params.github.length)} 条，AI 板块选 ${Math.min(targetOutputPerCategory.ai, params.ai.length)} 条，时事板块选 ${Math.min(targetOutputPerCategory.news, params.news.length)} 条（若候选不足则全选或适当精简）。`,
    "6. 【纯 JSON 输出】只输出严格合法的 JSON 对象，不要包含 Markdown 代码块标记或任何额外说明文字。",
  ].join("\n");

  const userPrompt = [
    `今天是 ${params.displayDate}，请根据以下三类候选素材撰写今日《每日热点简报》。`,
    "",
    "=== 候选 A：GitHub 热点开源项目 ===",
    formatCandidateList(params.github),
    "",
    "=== 候选 B：AI 前沿动态与论文 ===",
    formatCandidateList(params.ai),
    "",
    "=== 候选 C：全球时事与科技财经要闻 ===",
    formatCandidateList(params.news),
    "",
    "请严格按照以下 JSON Schema 输出（所有字段必填）：",
    JSON.stringify(
      {
        headline: "24字以内的今日总标题，提炼当天最核心的2~3个看点",
        editorLead: "80~140字的今日开篇导语，用专业编辑口吻串起今天开源、AI与宏观时事的核心主线",
        github: [
          {
            itemId: "gh-1",
            name: "owner/repo",
            tagline: "一句话精准说明这个项目是什么（25字以内）",
            highlights: "2~3句话说明核心能力、技术亮点或为什么值得开发者关注",
            tags: ["标签1", "标签2"],
          },
        ],
        ai: [
          {
            itemId: "ai-1",
            title: "精炼中文新闻标题",
            summary: "2~3句话讲清核心事实与关键信息",
            impact: "1~2句话点明对开发者、行业格局或技术趋势的实际意义",
            tags: ["模型", "开源"],
          },
        ],
        news: [
          {
            itemId: "nw-1",
            title: "精炼中文新闻标题",
            summary: "2~3句话客观交代事件核心要点",
            impact: "1~2句话补充背景脉络或对市场/公众的潜在影响",
            tags: ["国际", "宏观"],
          },
        ],
        dailyTakeaway: "60~120字的今日主编观察，给出一条跨板块的深度思考或趋势提醒",
      },
      null,
      2
    ),
  ].join("\n");

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}
