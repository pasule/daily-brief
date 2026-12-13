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
      if (item.meta?.forks !== undefined) metaParts.push(`Forks: ${item.meta.forks}`);
      if (item.meta?.language) metaParts.push(`语言: ${item.meta.language}`);
      if (item.meta?.license) metaParts.push(`License: ${item.meta.license}`);
      if (item.meta?.upvotes !== undefined) metaParts.push(`Upvotes: ${item.meta.upvotes}`);
      if (item.meta?.points !== undefined) metaParts.push(`HN Points: ${item.meta.points}`);
      if (item.publishedAt) metaParts.push(`时间: ${item.publishedAt.slice(0, 16)}`);

      return [
        `- [${item.id}] ${item.title}`,
        `  元数据: ${metaParts.join(" | ")}`,
        `  摘要: ${truncate(item.summary, 300)}`,
      ].join("\n");
    })
    .join("\n");
}

export function buildEditorialMessages(params: {
  displayDate: string;
  github: RawItem[];
  ai: RawItem[];
  tech?: RawItem[];
  news: RawItem[];
}): ChatMessage[] {
  const { targetOutputPerCategory } = COLLECTOR_LIMITS;
  const techItems = params.tech ?? [];

  const systemPrompt = [
    "你是一位资深的科技媒体与工程早报主编（融合 Morning Brew 的清晰层级、TLDR 的高信息密度，以及专业投研简报的克制客观）。",
    "你的任务是从今日采集的四个板块候选中，完成去重聚类、优中选优，并输出结构化 JSON（绝不直接输出 HTML），由前端 React Email 与 Web 看板组件渲染。",
    "",
    "必须严格遵守以下编辑铁律：",
    "1. 【严禁编造】每条入选内容都必须对应候选列表里真实存在的 itemId；所有事实、数据、价格、上下文窗口、开源协议、Star 数均必须严格来自候选素材，绝不臆造。",
    "2. 【事实与观点分离】在全球时事板块中，将「已确认事实(summary)」「各方立场(perspectives)」「编辑分析(impact)」清晰区分，避免把推断写成事实。",
    "3. 【理性归因】在 GitHub 板块的 whyTrending 字段，只能基于候选信息中已有的动态或清晰能力特征进行客观说明；若素材未交代走红原因，请如实说明“当前热度来自社区集中关注，具体触发因素建议结合 Release 与讨论进一步观察”，绝不凭空编造原因。",
    "4. 【量化留白】在 AI 板块的 keyMetrics 字段，仅当候选素材明确给出了量化参数/价格/上下文/基准数据时才提取，否则返回空数组 []。",
    "5. 【事件聚类】多条候选报道同一事件时，只选信息最全、来源最权威的一条 itemId 入选，在摘要中综合提炼。",
    "6. 【语言规范】全程使用流畅凝练的简体中文撰写（专有名词、仓库名、模型名、技术框架保留英文原名）；英文标题翻译改写为地道中文新闻短标题。",
    `7. 【精选数量】GitHub 选 ${Math.min(targetOutputPerCategory.github, params.github.length)} 条，AI 前沿选 ${Math.min(targetOutputPerCategory.ai, params.ai.length)} 条，技术资讯选 ${Math.min(targetOutputPerCategory.tech, techItems.length)} 条，全球时事选 ${Math.min(targetOutputPerCategory.news, params.news.length)} 条（若某板块候选为空则输出空数组）。`,
    "8. 【纯 JSON 输出】只输出严格合法的单个 JSON 对象，不要包含 Markdown 代码块或任何额外解释文字。",
  ].join("\n");

  const userPrompt = [
    `今天是 ${params.displayDate}，请基于以下四类候选素材，撰写今日《每日热点简报》结构化内容。`,
    "",
    "=== 候选 A：GitHub 热门开源项目 ===",
    formatCandidateList(params.github),
    "",
    "=== 候选 B：AI 前沿动态与论文 ===",
    formatCandidateList(params.ai),
    "",
    "=== 候选 C：技术资讯（后端/Java/Spring · 前端 · 数据库与云原生 · 开发工具） ===",
    formatCandidateList(techItems),
    "",
    "=== 候选 D：全球时事与科技财经要闻 ===",
    formatCandidateList(params.news),
    "",
    "请严格按以下 JSON 结构输出：",
    JSON.stringify(
      {
        headline: "24字以内的今日主标题，提炼当天最核心的2~3个看点",
        editorLead: "80~140字的今日开篇总览，用专业编辑口吻串起今天开源、AI、工程技术与全球时事的主线",
        topHighlights: [
          {
            title: "核心看点短标题（16字以内）",
            category: "开源趋势 | AI 前沿 | 技术动态 | 全球时事",
            summary: "一句话提炼影响与核心信号（35字以内）",
            anchorId: "sec-github | sec-ai | sec-tech | sec-news",
          },
        ],
        github: [
          {
            itemId: "gh-1",
            name: "owner/repo",
            tagline: "一句话精准定位（25字以内）",
            highlights: "2~3句话项目简介，说明解决的核心问题与定位",
            coreFeatures: ["核心功能1", "核心功能2", "核心功能3"],
            useCases: "一句话列出典型适用场景",
            devPerspective: "1~2句话从工程/架构视角点明值得学习或评估的设计",
            whyTrending: "基于已知素材的客观热度说明（不臆造未提及原因）",
            tags: ["标签1", "标签2", "标签3"],
          },
        ],
        ai: [
          {
            itemId: "ai-1",
            title: "精炼中文新闻标题",
            subCategory: "大模型发布 | 产品更新 | 开源论文 | API 与生态 | 行业趋势",
            summary: "2~3句话讲清事件概述与核心事实",
            keyMetrics: [
              { label: "仅在素材明确提及时填写指标名", value: "素材中出现的真实数值" },
            ],
            improvements: "如有对比上代或同类方案的改进点则概括（无则省略）",
            impact: "1~2句话分析对行业竞争格局或生态的影响",
            devFocus: "1句话点明开发者应关注的接入、成本、工具链或兼容变化",
            tags: ["标签1", "标签2"],
          },
        ],
        tech: [
          {
            itemId: "tc-1",
            title: "精炼中文技术新闻标题",
            subCategory: "后端与 Java | 前端生态 | 数据库与云原生 | 开发工具 | 工程实践",
            summary: "2~3句话说明版本变化、技术方案或关键进展",
            impact: "1~2句话分析对研发效率、架构演进或生产系统的影响",
            devFocus: "1句话给出升级、踩坑或落地评估建议",
            tags: ["标签1", "标签2"],
          },
        ],
        news: [
          {
            itemId: "nw-1",
            title: "精炼中文时事标题",
            subCategory: "国际政治 | 全球经济 | 科技政策 | 产业动态",
            locationTime: "简要时间与地点（若素材提及）",
            stakeholders: ["相关国家/组织/机构"],
            summary: "【已确认事实】2~3句话客观陈述经过核实的事件核心事实",
            background: "1句话交代关键背景脉络",
            perspectives: "【各方立场】客观简述不同相关方的表态或回应（如素材未提及可省略）",
            impact: "【编辑分析】1~2句话分析政治、经济或科技领域的潜在影响",
            followUp: "1句话提示接下来值得关注的时间节点或进展",
            tags: ["标签1", "标签2"],
          },
        ],
        deepDive: {
          title: "今日深度解读标题（从今天最重要的一条事件或跨板块趋势切入）",
          category: "AI 前沿 | 开源生态 | 技术架构 | 全球政经",
          sourceItemId: "对应真实候选的 itemId",
          summary: "100~160字的系统性拆解，说明为什么这是今天最值得花时间理解的信号",
          timeline: [
            { date: "近期/背景阶段", event: "关键节点事实描述" },
            { date: "今日进展", event: "今日发生的核心事件" },
          ],
          keyAngles: [
            { angle: "技术 / 产品维度", detail: "1~2句话深度分析" },
            { angle: "行业 / 商业维度", detail: "1~2句话深度分析" },
            { angle: "开发者 / 长期影响", detail: "1~2句话深度分析" },
          ],
          takeaway: "60~100字的主编深度结论",
        },
        dailyTakeaway: "60~110字的今日主编结语，提炼跨板块的底层趋势提醒",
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
