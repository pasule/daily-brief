import type { DigestDetailResponse, DigestSummaryRow } from "@/types/digest";

/**
 * Client-side opt-in demo preview payload shown ONLY when the user explicitly clicks
 * "预览示例简报" on an empty D1 database. Clearly labeled as demo preview data.
 */
export const SAMPLE_DIGEST_PREVIEW: DigestDetailResponse = {
  id: "demo-preview",
  digestDate: "2026-12-13",
  issueNumber: 1,
  emailStatus: "skipped",
  llmProvider: "demo",
  llmModel: "sample-preview",
  createdAt: "2026-12-13T00:02:00Z",
  prevDate: null,
  nextDate: null,
  siteMeta: {
    siteTitle: "每日热点简报",
    siteSubtitle: "GitHub · AI · 技术资讯 · 全球时事精选",
  },
  content: {
    digestDate: "2026-12-13",
    displayDate: "2026年12月13日 星期日",
    issueNumber: 1,
    readTimeMinutes: 6,
    headline: "多渠道 AI Agent 基础设施升温，云原生与大模型推理效率持续下探",
    editorLead:
      "本期（示例预览模式）展示新版「科技媒体 Newsletter + 数据看板」的结构化信息层级：覆盖 GitHub 开源项目深度拆解、AI 模型与参数对比、Java/前端/云原生工程动态、事实与观点分离的全球时事，以及带时间线的今日深度解读。",
    topHighlights: [
      {
        title: "多渠道 AI Agent 平台持续走热",
        category: "开源趋势",
        summary: "多模型路由、知识库编排与插件生态正成为开源 Agent 项目的标配能力。",
        anchorId: "sec-github",
      },
      {
        title: "端侧与边缘推理性价比进入新阶段",
        category: "AI 前沿",
        summary: "轻量级长上下文开源权重让中小团队能在低成本节点运行结构化工作流。",
        anchorId: "sec-ai",
      },
      {
        title: "算力与能源基础设施成政策焦点",
        category: "全球时事",
        summary: "多国围绕清洁电力与数据中心互联加速资本开支，同时收紧合规披露标准。",
        anchorId: "sec-news",
      },
    ],
    github: [
      {
        itemId: "gh-1",
        name: "langbot-app/LangBot",
        tagline: "面向多即时通信平台的多模型 AI Agent 开发平台",
        highlights:
          "提供统一模型接入、知识库检索、工作流编排与插件扩展体系，帮助团队快速把 LLM 能力落地到企业聊天渠道。",
        coreFeatures: [
          "多模型统一适配",
          "多平台消息路由",
          "RAG 知识库检索",
          "插件化扩展机制",
          "可视化工作流编排",
        ],
        useCases: "企业内部知识库助手、智能客服机器人、运维自动化通知与个人多端 AI 助手。",
        devPerspective:
          "值得重点研究其多渠道消息适配器抽象与插件生命周期隔离设计，能显著降低对接多 IM 平台的胶水代码成本。",
        whyTrending:
          "示例数据：近期社区对开箱即用的多渠道 Agent 部署方案关注度上升，具体触发点可结合 Releases 与社区讨论进一步核实。",
        tags: ["AI Agent", "Python", "多模型", "工作流"],
        url: "https://github.com/langbot-app/LangBot",
        releaseUrl: "https://github.com/langbot-app/LangBot/releases",
        source: "GitHub Trending",
        stars: 21720,
        todayStars: 832,
        growthRate: 3.98,
        forks: 1940,
        language: "Python",
        license: "Apache-2.0",
      },
      {
        itemId: "gh-2",
        name: "cloudflare/agents",
        tagline: "基于 Cloudflare Workers 与 Durable Objects 的持久化智能体 SDK",
        highlights:
          "把状态持久化、定时任务、WebSocket 实时通信与工具调用封装为边缘原生原语，省去传统后端容器运维。",
        coreFeatures: [
          "Durable Objects 状态持久化",
          "内置调度与定时唤醒",
          "WebSocket 双向流式通信",
          "MCP 工具协议原生支持",
        ],
        useCases: "边缘部署的低延迟 AI 助手、自动化巡检 Agent、轻量实时协作应用。",
        devPerspective:
          "将每个 Agent 实例映射到独立有状态边缘对象，有效规避传统 Serverless 冷启动与外部 Redis 状态同步开销。",
        whyTrending: "示例数据：边缘无服务器与 MCP 协议结合的实践模式受到全栈开发者关注。",
        tags: ["TypeScript", "Cloudflare", "Serverless", "MCP"],
        url: "https://github.com/cloudflare/agents",
        releaseUrl: "https://github.com/cloudflare/agents/releases",
        source: "GitHub Trending",
        stars: 12450,
        todayStars: 520,
        growthRate: 4.36,
        forks: 860,
        language: "TypeScript",
        license: "MIT",
      },
      {
        itemId: "gh-3",
        name: "spring-projects/spring-ai",
        tagline: "Java 与 Spring 生态官方 AI 工程应用框架",
        highlights:
          "为 Spring Boot 开发者提供标准化的模型调用、向量库抽象、结构化输出映射与可观测性集成。",
        coreFeatures: [
          "ChatClient 流式统一接口",
          "结构化 POJO 输出映射",
          "20+ 向量数据库集成",
          "Micrometer 指标追踪",
        ],
        useCases: "Java 企业存量系统平滑接入大模型、微服务智能检索、合规审计场景。",
        devPerspective:
          "延续 Spring 一贯的模板方法与自动装配哲学，Java 团队无需切换语言栈即可落地生产级 AI 服务。",
        whyTrending: "示例数据：企业级 Java 后端团队对生产级可观测性与标准化 SDK 需求旺盛。",
        tags: ["Java", "Spring Boot", "AI SDK"],
        url: "https://github.com/spring-projects/spring-ai",
        releaseUrl: "https://github.com/spring-projects/spring-ai/releases",
        source: "GitHub AI 活跃榜",
        stars: 9840,
        todayStars: 315,
        growthRate: 3.31,
        forks: 1420,
        language: "Java",
        license: "Apache-2.0",
      },
    ],
    ai: [
      {
        itemId: "ai-1",
        title: "轻量级长上下文开源推理模型发布，边缘节点结构化输出延迟大幅降低",
        subCategory: "大模型发布",
        summary:
          "开源社区发布新一代稀疏激活推理模型，在更小活跃参数规模下兼顾 256K 长上下文理解与严谨 JSON 输出稳定性，面向开发者开放权重与商用许可。",
        keyMetrics: [
          { label: "上下文窗口", value: "256K Tokens（示例）" },
          { label: "模型形态", value: "MoE 稀疏激活" },
          { label: "开源协议", value: "Apache-2.0" },
          { label: "部署定位", value: "边缘 / 单卡高吞吐推理" },
        ],
        improvements:
          "相比上一代同量级模型，在工具调用准确率、长文信息抽取一致性与首字响应时间上有明显提升。",
        impact:
          "中小团队无需依赖高成本闭源旗舰模型即可构建高可靠度的自动化日报、客服与数据清洗管道。",
        devFocus:
          "关注 OpenAI 兼容 API 的结构化 JSON 模式支持，以及量化后在 Workers AI 或 vLLM 上的显存占用表现。",
        tags: ["开源模型", "长上下文", "边缘推理"],
        url: "https://huggingface.co/blog",
        source: "Hugging Face Blog",
      },
      {
        itemId: "ai-2",
        title: "MCP 工具协议生态扩展，主流 IDE 与云平台推进标准化权限模型",
        subCategory: "API 与生态",
        summary:
          "多家工具链厂商联合更新 Model Context Protocol 实践规范，重点补齐细粒度只读/写入权限隔离与远程 OAuth 鉴权机制。",
        improvements: "解决早期本地 stdio 插件难以安全接入云端多租户企业数据源的痛点。",
        impact:
          "工具集成正从各家私有 Function Calling 胶水代码转向跨模型复用的开放协议层。",
        devFocus: "建议在自研内部平台中优先封装只读 MCP Server，并严格审计工具参数边界。",
        tags: ["MCP", "Agent 协议", "安全合规"],
        url: "https://openai.com/news",
        source: "OpenAI News",
      },
    ],
    tech: [
      {
        itemId: "tc-1",
        title: "Spring Boot 生态推进虚拟线程与容器内存占用优化实践",
        subCategory: "后端与 Java",
        summary:
          "Spring 官方技术博客分享基于最新 LTS JDK 虚拟线程的高并发调优指南，重点剖析连接池背压控制与结构化并发模式下的可观测性配置。",
        impact:
          "高 I/O 密集型微服务在保持同步编程可读性的同时，能显著减少容器副本数与内存开销。",
        devFocus: "升级前建议排查 synchronized 锁导致的线程钉住（pinning）与数据库连接池上限设置。",
        tags: ["Java", "Spring Boot", "虚拟线程"],
        url: "https://spring.io/blog",
        source: "Spring Blog",
      },
      {
        itemId: "tc-2",
        title: "Cloudflare Workers Static Assets 与边缘全栈路由能力升级",
        subCategory: "数据库与云原生",
        summary:
          "通过原生静态资源托管结合 Hono 与 D1，开发者可将 React SPA 前端、后端 API 与定时 Workflow 合并至单一 Worker 零冷启动部署。",
        impact:
          "大幅简化中小型全栈应用的运维拓扑，静态页面直接由全球边缘 CDN 返回，动态接口按需触发 Worker。",
        devFocus: "善用 run_worker_first 规则精确划分 /api/* 与 SPA 路由边界，避免无效计费。",
        tags: ["Cloudflare", "Serverless", "全栈架构"],
        url: "https://blog.cloudflare.com",
        source: "Cloudflare Blog",
      },
    ],
    news: [
      {
        itemId: "nw-1",
        title: "多国推进跨区域清洁电力与算力中心并网协作框架",
        subCategory: "科技政策",
        locationTime: "布鲁塞尔 / 华盛顿 · 近期",
        stakeholders: ["欧盟能源监管机构", "大型云服务商", "区域电网运营商"],
        summary:
          "多个主要经济体公布新一轮电网扩容与数据中心能耗披露指引，要求超大规模新建算力中心提交中长期绿电采购与余热回收方案。",
        background:
          "随着生成式 AI 训练与推理集群持续扩容，多地核心枢纽电网接入排队周期已延长至数年。",
        perspectives:
          "行业协会呼吁加快审批以保持算力竞争力；能源监管方与环保机构则强调必须防止居民电价波动并保障电网调峰安全。",
        impact:
          "算力竞争正从单纯的芯片采购延伸至能源供给与能效比，低功耗推理架构与边缘分布部署将获得更强政策红利。",
        followUp: "关注下季度欧盟与北美电网接入细则的正式征求意见稿。",
        tags: ["算力能源", "科技政策", "数据中心"],
        url: "https://www.bbc.com/news/world",
        source: "BBC World",
      },
    ],
    deepDive: {
      title: "从单点对话到持久化工作流：AI Agent 工程化的三个关键拐点",
      category: "AI 前沿 · 工程架构",
      sourceItemId: "gh-2",
      sourceUrl: "https://github.com/cloudflare/agents",
      sourceName: "GitHub Trending",
      summary:
        "回顾今日 GitHub 热门榜与 AI 协议动态，可以看到一个清晰共性：开发者不再满足于一次性 Chat 问答，而是将重点转向“状态持久化 + 确定性工作流编排 + 严格结构化输出”的生产级工程底座。",
      timeline: [
        { date: "第一阶段", event: "以 Prompt 拼接为主的脚本式调用，稳定性高度依赖人工兜底。" },
        { date: "第二阶段", event: "Function Calling 与 RAG 普及，开始接入企业文档与内部 API。" },
        {
          date: "当前拐点",
          event: "Workflows 独立重试 + 结构化 JSON Schema 核验 + MCP 统一权限层成为标配。",
        },
      ],
      keyAngles: [
        {
          angle: "技术与架构维度",
          detail: "让大模型专注输出结构化 JSON，把渲染、去重、重试和状态存储交给确定性代码执行。",
        },
        {
          angle: "成本与部署维度",
          detail: "小模型低成本推理叠加 Serverless 按需计费，使个人与小团队能以极低成本长期运营自动化产品。",
        },
        {
          angle: "工程治理维度",
          detail: "事实核验（Grounding）与信息分层（事实 / 观点 / 分析）是防止 AI 幻觉污染生产内容的核心护城河。",
        },
      ],
      takeaway:
        "未来高价值的 AI 应用并非壳子更华丽，而是把确定性数据管道、严谨校验与高可读性信息展示真正融为一体。",
    },
    dailyTakeaway:
      "无论开源项目、模型发布还是底层基础设施，今天所有信号都指向同一主题：工程化与性价比正在取代概念演示，成为决定技术落地速度的核心变量。",
    sourceList: [
      "GitHub Trending",
      "Hugging Face Blog",
      "OpenAI News",
      "Spring Blog",
      "Cloudflare Blog",
      "BBC World",
    ],
    generatedAt: "2026-12-13T00:02:00Z",
  },
  repoTrends: [
    {
      repoName: "langbot-app/LangBot",
      language: "Python",
      url: "https://github.com/langbot-app/LangBot",
      points: [
        { date: "2026-12-07", stars: 17900, todayStars: 410 },
        { date: "2026-12-08", stars: 18420, todayStars: 520 },
        { date: "2026-12-09", stars: 19010, todayStars: 590 },
        { date: "2026-12-10", stars: 19560, todayStars: 550 },
        { date: "2026-12-11", stars: 20210, todayStars: 650 },
        { date: "2026-12-12", stars: 20888, todayStars: 678 },
        { date: "2026-12-13", stars: 21720, todayStars: 832 },
      ],
    },
    {
      repoName: "cloudflare/agents",
      language: "TypeScript",
      url: "https://github.com/cloudflare/agents",
      points: [
        { date: "2026-12-07", stars: 10100, todayStars: 280 },
        { date: "2026-12-08", stars: 10440, todayStars: 340 },
        { date: "2026-12-09", stars: 10820, todayStars: 380 },
        { date: "2026-12-10", stars: 11190, todayStars: 370 },
        { date: "2026-12-11", stars: 11520, todayStars: 330 },
        { date: "2026-12-12", stars: 11930, todayStars: 410 },
        { date: "2026-12-13", stars: 12450, todayStars: 520 },
      ],
    },
  ],
  historyStats: [
    { digestDate: "2026-12-08", headline: "示例期次 01", githubCount: 5, aiCount: 5, techCount: 4, newsCount: 5, totalItems: 19, totalTodayStars: 1620 },
    { digestDate: "2026-12-09", headline: "示例期次 02", githubCount: 5, aiCount: 6, techCount: 4, newsCount: 5, totalItems: 20, totalTodayStars: 1840 },
    { digestDate: "2026-12-10", headline: "示例期次 03", githubCount: 5, aiCount: 5, techCount: 3, newsCount: 6, totalItems: 19, totalTodayStars: 1490 },
    { digestDate: "2026-12-11", headline: "示例期次 04", githubCount: 5, aiCount: 5, techCount: 4, newsCount: 5, totalItems: 19, totalTodayStars: 2110 },
    { digestDate: "2026-12-12", headline: "示例期次 05", githubCount: 4, aiCount: 6, techCount: 4, newsCount: 5, totalItems: 19, totalTodayStars: 1930 },
    { digestDate: "2026-12-13", headline: "多渠道 AI Agent 基础设施升温", githubCount: 3, aiCount: 2, techCount: 2, newsCount: 1, totalItems: 8, totalTodayStars: 1667 },
  ],
};

export const SAMPLE_RECENT_SUMMARIES: DigestSummaryRow[] = [
  {
    id: "demo-preview",
    digest_date: "2026-12-13",
    headline: SAMPLE_DIGEST_PREVIEW.content.headline,
    editor_lead: SAMPLE_DIGEST_PREVIEW.content.editorLead,
    item_count: 8,
    email_status: "skipped",
    llm_provider: "demo",
    llm_model: "sample-preview",
    created_at: "2026-12-13 00:02:00",
  },
];
