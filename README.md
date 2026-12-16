# 每日热点简报 (Daily Brief)

基于 **Cloudflare 全栈原生 Serverless**（Workers + Workflows + Workers AI + D1 + Email Service + Static Assets）构建的自动化每日早报系统，采用 **「一套结构化 JSON 数据 · 两套前端渲染」** 架构：

- **邮件端（React Email）**：模块化 React Email 组件渲染，兼容 Gmail / Apple Mail / Outlook，内置 KPI 统计卡片、HTML 表格版 GitHub 增长排行柱状图、板块分布条与时间线。
- **网页端（React + Tailwind CSS v4 + shadcn/ui + Recharts）**：科技媒体 Newsletter + 数据看板（Dashboard）风格，提供交互式图表、语言/分类筛选、Accordion 深度拆解、暗黑模式、全文搜索归档与跨期数据洞察页（`/insights`）。

---

## 日报内容结构

1. **00. 日报头部**：期数编号（`NO. XXX`）、日期、今日主题、预计阅读时间、目录快速定位。
2. **01. 今日总览**：4 大核心板块 KPI 统计卡、主编导语与 **核心看点 TOP 3**。
3. **数据可视化看板**：GitHub 热门项目今日增长排行、今日资讯板块占比环形图、基于 D1 `repo_snapshots` 的近 7 日 Star 趋势折线图与近 14 期资讯量堆叠图。
4. **02. GitHub 热门项目**：累计 Stars、今日新增、今日增长率（确定性计算）、Forks、语言、开源协议、核心功能、适用场景、开发者视角、理性热度观察及 Releases 链接。
5. **03. AI 前沿动态**：大模型发布 / 产品更新 / 开源论文 / API 与生态分类，含结构化核心参数表、改进对比、行业影响与开发者关注点。
6. **04. 技术资讯（新增）**：追踪后端 / Java / Spring、前端生态、数据库与云原生、开发工具链动态。
7. **05. 全球时事**：国际政治、全球经济与重大科技政策，将 **已确认事实 / 各方立场 / AI 影响分析** 明确分离。
8. **06. 今日深度解读**：围绕当日核心事件展开事件脉络时间线（Timeline）与多维度拆解。
9. **07. 主编洞察与底部**：主编结语、数据来源清单、生成时间与网页交互看板入口。

---

## 核心架构

```text
Cloudflare Cron Triggers (每日 08:00 北京时间 = 00:00 UTC)
        │
        ▼
Cloudflare Workflows (DailyDigestWorkflow — 每步独立重试、状态持久化)
  ├─ 1. 并行采集：GitHub Trending/API · AI(HF/HN/RSS) · 技术资讯(Spring/InfoQ/CF/PG/K8s) · 全球时事
  ├─ 2. 去重与快照：URL 规范化 + 标题相似度 + D1 近 10 天去重 + 写入 repo_snapshots 每日快照
  ├─ 3. AI 主编撰稿：输出严格校验的结构化 JSON（Workers AI / Gemini / OpenAI 兼容）
  ├─ 4. React Email 渲染与归档：渲染响应式邮件 HTML/纯文本，存入 Cloudflare D1
  └─ 5. 邮件投递：Cloudflare 原生 Email Service（send_email binding）或 Resend

同一个 Worker 同时对外提供：
  ├─ Static Assets (dist/client)   React + shadcn/ui + Recharts 交互看板站（/ · /archive · /digest/:date · /insights）
  ├─ GET  /digest/:date/email      单期 React Email 邮件原稿预览
  ├─ GET  /api/digests/latest      最新一期简报与趋势数据 JSON
  ├─ GET  /api/digests?q=...       历史简报分页与全文检索 API
  ├─ GET  /api/digests/:date       单期完整结构化 JSON + 7 日仓库趋势
  ├─ GET  /api/trends              跨期数据洞察与高频开源仓库榜单
  └─ POST /api/admin/trigger       管理员鉴权手动触发（支持 dryRun 试跑）
```

---

## 目录结构

```text
.
├── migrations/
│   ├── 0001_init.sql                # D1 核心表（seen_items / digests / workflow_runs）
│   └── 0002_repo_snapshots.sql      # D1 每日 GitHub 仓库快照表（驱动 7 日 Star 趋势图）
├── src/                             # Cloudflare Worker 后端 + React Email
│   ├── index.ts                     # Worker 入口（Hono API + 静态资源回退 + Cron + 导出 Workflow）
│   ├── types.ts                     # 领域模型与严格 Zod Schema
│   ├── config/sources.ts            # 数据源集中配置（AI / 技术资讯 / 全球时事 RSS）
│   ├── collectors/                  # GitHub / AI / Tech / News / 通用 RSS 采集器
│   ├── pipeline/                    # 去重排序 (dedup.ts) · 多模型客户端 (llm.ts) · 核验撰稿 (editorial.ts)
│   ├── prompts/daily-brief.ts       # 结构化 JSON 主编 Prompt（事实/观点/分析分离）
│   ├── emails/                      # React Email 模块化邮件组件库
│   │   ├── DailyBriefEmail.tsx
│   │   ├── render.ts
│   │   └── components/              # EmailLayout / DigestHeader / DigestStats / DailyOverview / TrendChart / GithubCard / AINewsCard / TechNewsCard / WorldNewsCard / Timeline / EmailFooter
│   ├── notifiers/email.ts           # Cloudflare Email Service / Resend 发信适配 + 失败告警
│   ├── storage/repository.ts        # D1 数据与趋势快照访问层
│   └── workflows/daily-digest.ts    # Cloudflare Workflow 编排主流程
├── web/                             # React + Vite + Tailwind CSS v4 + shadcn/ui + Recharts 网页端
│   ├── index.html
│   └── src/
│       ├── components/ui/           # shadcn/ui 组件（Card / Badge / Tabs / Accordion / Progress / Table / Chart 等）
│       ├── components/digest/       # Hero / TopHighlights / DigestCharts / 四大板块卡片 / DeepDive Timeline / TOC
│       ├── pages/                   # HomePage / DigestDetailPage / ArchivePage / InsightsPage
│       └── lib/                     # API 客户端与示例预览模式
├── test/                            # 单元测试与 Worker / D1 / React Email 集成测试
├── wrangler.jsonc                   # Cloudflare Workers / Static Assets / Workflows / D1 / AI / Email 配置
└── .github/workflows/deploy.yml     # GitHub Actions 自动构建、校验、迁移与部署
```

---

## 快速开发与上线步骤

### 1. 安装依赖与本地开发

```bash
npm install
cp .dev.vars.example .dev.vars
# 编辑 .dev.vars 填入 RECIPIENT_EMAIL 和 ADMIN_TOKEN

# 初始化本地 D1 数据库（包含 0001 与 0002 迁移）
npm run db:migrate:local

# 构建 shadcn/ui 前端并启动本地 Worker 服务（http://127.0.0.1:8787）
npm run dev

# 如需前端热更新开发，可另开终端运行 Vite 开发服务器（自动代理 /api 到 8787）
npm run dev:web
```

> 提示：本地空数据库打开首页时，可点击「预览新版示例简报与可视化看板」按钮直接体验完整 UI、图表、折叠拆解与暗黑模式。

### 2. 数据库迁移与部署

```bash
# 应用远程 D1 迁移（新增 repo_snapshots 快照表）
npm run db:migrate:remote

# 构建前端并部署 Worker + Static Assets 到 Cloudflare
npm run deploy
```

### 3. 手动试跑一次（验证完整链路）

```bash
# 仅生成并写入网页归档，不发邮件（dryRun）
curl -X POST https://daily.yourdomain.com/api/admin/trigger \
  -H "Authorization: Bearer <你的 ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"dryRun": true}'

# 完整生成并通过 React Email 发送到邮箱
curl -X POST https://daily.yourdomain.com/api/admin/trigger \
  -H "Authorization: Bearer <你的 ADMIN_TOKEN>"
```

---

## 灵活切换大模型或发信服务

- **Google Gemini API**：注入 `GEMINI_API_KEY` 并将 `wrangler.jsonc` 中 `LLM_PROVIDER` 改为 `"gemini"`（失败时自动回退 Workers AI）。
- **OpenAI / DeepSeek / OpenRouter 兼容接口**：将 `LLM_PROVIDER` 改为 `"openai-compatible"`，并配置 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL`。
- **Resend 发信**：将 `EMAIL_PROVIDER` 改为 `"resend"`，并注入 `RESEND_API_KEY`。

