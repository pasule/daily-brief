# 每日热点简报 (Daily Brief)

基于 **Cloudflare 全栈原生 Serverless** 构建的自动化每日早报系统：每天定时收集 **GitHub 热门开源**、**AI 前沿动态与论文**、**全球时事与财经要闻**，自动去重、由大模型撰写成专业编辑风格的中文简报，定时推送到你的邮箱，并同步沉淀为可搜索的**网页版历史归档站**。

---

## 核心架构

```text
Cloudflare Cron Triggers (每日 08:00 北京时间 = 00:00 UTC)
        │
        ▼
Cloudflare Workflows (DailyDigestWorkflow — 每步独立重试、状态持久化)
  ├─ 1. 并行采集：GitHub Trending / Search API · HF Daily Papers · HN · AI & 时事 RSS
  ├─ 2. 去重与初筛：URL 规范化 + 标题相似度去重 + D1 近 10 天历史去重
  ├─ 3. AI 主编撰稿：默认 Cloudflare Workers AI（零外部 Key），支持一键切 Gemini / OpenAI 兼容
  ├─ 4. 渲染与归档：生成响应式邮件 HTML/纯文本，存入 Cloudflare D1
  └─ 5. 邮件投递：默认 Cloudflare 原生 Email Service（send_email binding），支持切换 Resend

同一个 Worker 同时对外提供：
  ├─ GET  /                  最新一期简报阅读页
  ├─ GET  /archive?q=...     历史简报分页与全文检索
  ├─ GET  /digest/:date      单期固定链接（支持查看邮件原稿 /digest/:date/email）
  └─ POST /api/admin/trigger 管理员鉴权手动触发（支持 dryRun 试跑）
```

## 目录结构

```text
.
├── migrations/
│   └── 0001_init.sql             # D1 建表脚本（seen_items / digests / workflow_runs）
├── src/
│   ├── index.ts                  # Worker 入口（Hono Web/API + Cron scheduled + 导出 Workflow）
│   ├── types.ts                  # 领域模型与 Zod 校验 Schema
│   ├── config/sources.ts         # 数据源集中配置（增删 RSS 源只改这里）
│   ├── collectors/               # GitHub / AI / 时事 / 通用 RSS 采集器
│   ├── pipeline/                 # 去重排序 (dedup.ts) · 多模型客户端 (llm.ts) · 核验撰稿 (editorial.ts)
│   ├── prompts/daily-brief.ts    # 中文专业编辑简报 Prompt
│   ├── templates/email.ts        # 响应式邮件 HTML + 纯文本模板
│   ├── notifiers/email.ts        # Cloudflare Email Service / Resend 发信适配 + 失败告警
│   ├── storage/repository.ts     # D1 数据访问层
│   ├── web/pages.ts              # 网页版阅读与历史归档页面
│   └── workflows/daily-digest.ts # Cloudflare Workflow 编排主流程
├── test/                         # 单元测试与 Worker 集成测试
├── wrangler.jsonc                # Cloudflare Workers / Cron / Workflows / D1 / AI / Email 配置
└── .github/workflows/deploy.yml  # GitHub Actions 自动校验与部署
```

---

## 快速上线步骤

### 1. 安装依赖与本地开发

```bash
npm install
cp .dev.vars.example .dev.vars
# 编辑 .dev.vars 填入 RECIPIENT_EMAIL 和 ADMIN_TOKEN

# 初始化本地 D1 数据库
npm run db:migrate:local

# 启动本地开发服务
npm run dev
```

### 2. 创建 Cloudflare D1 数据库并更新配置

```bash
npx wrangler login
npx wrangler d1 create daily-brief-db
```

将命令返回的 `database_id` 填入 `wrangler.jsonc` 的 `d1_databases[0].database_id`，同时把 `SITE_URL` 和 `EMAIL_FROM` 改成你的 Cloudflare 域名，然后执行远程建表：

```bash
npm run db:migrate:remote
```

### 3. 开启 Cloudflare 原生邮件发送（零第三方账号）

```bash
# 为托管在 Cloudflare DNS 上的域名开通 Email Sending（自动配 SPF/DKIM/DMARC）
npx wrangler email sending enable yourdomain.com

# 免费版需先验证你的收件邮箱地址（会发一封验证邮件）
npx wrangler email routing addresses create you@example.com
```

### 4. 注入生产密钥并部署

```bash
npx wrangler secret put RECIPIENT_EMAIL
npx wrangler secret put ADMIN_TOKEN
# 可选：提高 GitHub API 速率限制
# npx wrangler secret put GITHUB_TOKEN

npm run deploy
```

### 5. 手动试跑一次（验证完整链路）

```bash
# 仅生成并写入网页归档，不发邮件（dryRun）
curl -X POST https://daily.yourdomain.com/api/admin/trigger \
  -H "Authorization: Bearer <你的 ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"dryRun": true}'

# 完整生成并发送邮件到你的邮箱
curl -X POST https://daily.yourdomain.com/api/admin/trigger \
  -H "Authorization: Bearer <你的 ADMIN_TOKEN>"
```

---

## 灵活切换大模型或发信服务

### 切换到 Google AI Studio 免费 Gemini API（中文撰稿质量更高）
1. 用 Google 账号登录 [Google AI Studio](https://aistudio.google.com/) 免费生成 API Key。
2. 注入密钥并将 `wrangler.jsonc` 中 `LLM_PROVIDER` 改为 `"gemini"`（失败时仍会自动回退到 Workers AI）：
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   ```

### 切换到 DeepSeek / OpenAI / OpenRouter 等兼容接口
将 `LLM_PROVIDER` 改为 `"openai-compatible"`，并配置 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL`。

### 切换到 Resend（方便未来扩展给多人订阅）
将 `EMAIL_PROVIDER` 改为 `"resend"`，并执行 `npx wrangler secret put RESEND_API_KEY`。

---

## GitHub 自动部署（CI/CD）

有两种方式任选其一：
1. **Cloudflare 原生 Workers Builds（最省心）**：在 Cloudflare Dashboard → Workers → Settings → Git Integration 直接关联你的 GitHub 仓库，push 到 `main` 自动部署。
2. **GitHub Actions（已内置 `.github/workflows/deploy.yml`）**：在 GitHub 仓库 Settings → Secrets 中添加 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`，每次推送到 `main` 自动执行类型检查、测试、D1 迁移和部署。
