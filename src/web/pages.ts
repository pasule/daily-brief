import type { DigestSummaryRow } from "../storage/repository";
import type {
  DigestContent,
  DigestRecord,
  VerifiedGithubItem,
  VerifiedNewsItem,
} from "../types";
import { escapeHtml } from "../utils/text";

interface LayoutOptions {
  pageTitle: string;
  siteTitle: string;
  siteSubtitle: string;
  activeNav: "home" | "archive";
  searchQuery?: string;
  bodyHtml: string;
}

const BASE_STYLES = `
:root {
  --bg: #fafaf8;
  --surface: #ffffff;
  --surface-subtle: #f4f4f1;
  --ink: #141413;
  --ink-secondary: #4a4a46;
  --ink-muted: #767670;
  --border: #e6e5df;
  --accent-gh: #4338ca;
  --accent-gh-bg: #eef2ff;
  --accent-ai: #047857;
  --accent-ai-bg: #ecfdf5;
  --accent-news: #b45309;
  --accent-news-bg: #fffbeb;
  --masthead-bg: #111318;
  --masthead-ink: #f8fafc;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0e1014;
    --surface: #161920;
    --surface-subtle: #1d212b;
    --ink: #f1f3f5;
    --ink-secondary: #c2c8d1;
    --ink-muted: #8b94a3;
    --border: #272c38;
    --accent-gh: #818cf8;
    --accent-gh-bg: rgba(99, 102, 241, 0.16);
    --accent-ai: #34d399;
    --accent-ai-bg: rgba(16, 185, 129, 0.16);
    --accent-news: #fbbf24;
    --accent-news-bg: rgba(245, 158, 11, 0.16);
    --masthead-bg: #090b0f;
    --masthead-ink: #f8fafc;
  }
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Segoe UI", Roboto, sans-serif;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner {
  max-width: 1080px;
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.brand {
  display: flex;
  align-items: baseline;
  gap: 10px;
  text-decoration: none;
}
.brand-name {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.brand-sub {
  font-size: 12px;
  color: var(--ink-muted);
}
.nav-right {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.nav-link {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-secondary);
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background 0.15s ease, color 0.15s ease;
}
.nav-link:hover, .nav-link.active {
  color: var(--ink);
  background: var(--surface-subtle);
}
.search-form {
  display: flex;
  align-items: center;
  gap: 6px;
}
.search-input {
  width: 190px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--ink);
  font-size: 13px;
  outline: none;
}
.search-input:focus {
  border-color: var(--accent-gh);
}
.container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 28px 20px 64px;
}
.grid-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 28px;
  align-items: start;
}
@media (max-width: 880px) {
  .grid-layout { grid-template-columns: 1fr; }
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
}
.masthead {
  background: var(--masthead-bg);
  color: var(--masthead-ink);
  padding: 32px 34px;
}
.masthead-kicker {
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #94a3b8;
  font-weight: 600;
}
.masthead h1 {
  margin: 10px 0 12px;
  font-size: clamp(22px, 3vw, 30px);
  line-height: 1.3;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.masthead-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  font-size: 13px;
  color: #cbd5e1;
}
.article-body {
  padding: 28px 34px 36px;
}
@media (max-width: 600px) {
  .masthead, .article-body { padding: 22px 18px; }
}
.lead-box {
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px 20px;
  margin-bottom: 24px;
}
.lead-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-muted);
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}
.lead-box p {
  margin: 0;
  font-size: 15.5px;
  color: var(--ink);
  line-height: 1.8;
}
.section-nav {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}
.pill-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid var(--border);
  background: var(--surface);
}
.pill-link:hover { background: var(--surface-subtle); }
.section-block { margin-top: 34px; }
.section-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.section-title {
  margin: 0 0 12px;
  font-size: 21px;
  font-weight: 800;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--border);
}
.sec-gh .section-kicker { color: var(--accent-gh); }
.sec-gh .section-title { border-bottom-color: var(--accent-gh); }
.sec-ai .section-kicker { color: var(--accent-ai); }
.sec-ai .section-title { border-bottom-color: var(--accent-ai); }
.sec-news .section-kicker { color: var(--accent-news); }
.sec-news .section-title { border-bottom-color: var(--accent-news); }

.item-row {
  padding: 18px 0;
  border-bottom: 1px solid var(--border);
}
.item-row:last-child { border-bottom: none; }
.item-title {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.45;
  text-decoration: none;
  color: var(--ink);
}
.item-title:hover { text-decoration: underline; }
.item-stats {
  margin-top: 4px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent-gh);
}
.item-tagline {
  margin: 8px 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}
.item-summary {
  margin: 8px 0 10px;
  font-size: 14.5px;
  color: var(--ink-secondary);
  line-height: 1.78;
}
.impact-box {
  margin: 10px 0;
  padding: 10px 14px;
  background: var(--surface-subtle);
  border-left: 3px solid var(--border);
  border-radius: 0 8px 8px 0;
  font-size: 13.5px;
  color: var(--ink-secondary);
}
.sec-ai .impact-box { border-left-color: var(--accent-ai); }
.sec-news .impact-box { border-left-color: var(--accent-news); }
.item-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--ink-muted);
}
.tag {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}
.tag-gh { background: var(--accent-gh-bg); color: var(--accent-gh); }
.tag-ai { background: var(--accent-ai-bg); color: var(--accent-ai); }
.tag-news { background: var(--accent-news-bg); color: var(--accent-news); }
.ext-link {
  margin-left: auto;
  font-weight: 600;
  text-decoration: none;
}
.ext-link:hover { text-decoration: underline; }
.takeaway-box {
  margin-top: 34px;
  padding: 20px 24px;
  background: var(--masthead-bg);
  color: var(--masthead-ink);
  border-radius: 12px;
}
.takeaway-label {
  font-size: 11.5px;
  letter-spacing: 0.1em;
  font-weight: 700;
  color: #38bdf8;
  margin-bottom: 6px;
}
.takeaway-box p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.8;
  color: #e2e8f0;
}
.rail-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
}
.rail-title {
  margin: 0 0 14px;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.03em;
  color: var(--ink);
}
.rail-item {
  display: block;
  padding: 11px 0;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
}
.rail-item:last-child { border-bottom: none; }
.rail-date {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-muted);
}
.rail-headline {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
  margin-top: 3px;
  line-height: 1.45;
}
.rail-item:hover .rail-headline { color: var(--accent-gh); }
.archive-list {
  display: grid;
  gap: 14px;
}
.archive-card {
  display: block;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px 24px;
  text-decoration: none;
  transition: border-color 0.15s ease, transform 0.15s ease;
}
.archive-card:hover {
  border-color: var(--accent-gh);
  transform: translateY(-1px);
}
.archive-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
  color: var(--ink-muted);
  margin-bottom: 6px;
}
.archive-title {
  margin: 0 0 8px;
  font-size: 19px;
  font-weight: 800;
  line-height: 1.38;
}
.archive-lead {
  margin: 0;
  font-size: 14px;
  color: var(--ink-secondary);
  line-height: 1.7;
}
.pager {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 28px;
  gap: 12px;
}
.btn {
  display: inline-block;
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
}
.btn:hover { background: var(--surface-subtle); }
.empty-state {
  background: var(--surface);
  border: 1px dashed var(--border);
  border-radius: 16px;
  padding: 48px 28px;
  text-align: center;
}
.empty-state h2 { margin: 0 0 10px; font-size: 22px; }
.empty-state p { color: var(--ink-secondary); max-width: 520px; margin: 0 auto 14px; }
.code-pill {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
}
footer.site-footer {
  max-width: 1080px;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
  font-size: 12.5px;
  color: var(--ink-muted);
  border-top: 1px solid var(--border);
}
`;

function renderLayout(opts: LayoutOptions): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.pageTitle)} · ${escapeHtml(opts.siteTitle)}</title>
  <style>${BASE_STYLES}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/">
        <span class="brand-name">${escapeHtml(opts.siteTitle)}</span>
        <span class="brand-sub">${escapeHtml(opts.siteSubtitle)}</span>
      </a>
      <nav class="nav-right">
        <a class="nav-link ${opts.activeNav === "home" ? "active" : ""}" href="/">最新一期</a>
        <a class="nav-link ${opts.activeNav === "archive" ? "active" : ""}" href="/archive">历史归档</a>
        <form class="search-form" action="/archive" method="get">
          <input class="search-input" type="search" name="q" placeholder="搜索历史简报…" value="${escapeHtml(opts.searchQuery ?? "")}" />
        </form>
      </nav>
    </div>
  </header>
  <main class="container">
    ${opts.bodyHtml}
  </main>
  <footer class="site-footer">
    ${escapeHtml(opts.siteTitle)} · Powered by Cloudflare Workers, Workflows, Workers AI, D1 &amp; Email Service
  </footer>
</body>
</html>`;
}

function renderGithubItemWeb(item: VerifiedGithubItem): string {
  const stats = [
    item.language ? escapeHtml(item.language) : null,
    item.stars !== undefined ? `★ ${item.stars.toLocaleString("en-US")}` : null,
    item.todayStars !== undefined
      ? `今日 +${item.todayStars.toLocaleString("en-US")}`
      : null,
  ].filter(Boolean);

  return `<article class="item-row">
    <a class="item-title" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name)}</a>
    ${stats.length > 0 ? `<div class="item-stats">${stats.join(" · ")}</div>` : ""}
    <div class="item-tagline">${escapeHtml(item.tagline)}</div>
    <p class="item-summary">${escapeHtml(item.highlights)}</p>
    <div class="item-footer">
      ${item.tags.map((t) => `<span class="tag tag-gh">${escapeHtml(t)}</span>`).join("")}
      <span>来源：${escapeHtml(item.source)}</span>
      <a class="ext-link" style="color:var(--accent-gh)" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">GitHub 仓库 →</a>
    </div>
  </article>`;
}

function renderNewsItemWeb(
  item: VerifiedNewsItem,
  tagClass: "tag-ai" | "tag-news",
  linkColorVar: string
): string {
  return `<article class="item-row">
    <a class="item-title" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
    <p class="item-summary">${escapeHtml(item.summary)}</p>
    <div class="impact-box"><strong>编辑观察：</strong>${escapeHtml(item.impact)}</div>
    <div class="item-footer">
      ${item.tags.map((t) => `<span class="tag ${tagClass}">${escapeHtml(t)}</span>`).join("")}
      <span>来源：${escapeHtml(item.source)}</span>
      <a class="ext-link" style="color:var(${linkColorVar})" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">阅读原文 →</a>
    </div>
  </article>`;
}

function renderDigestArticleCard(record: DigestRecord, content: DigestContent): string {
  const emailBadge =
    record.email_status === "sent"
      ? "邮件已投递"
      : record.email_status === "skipped"
        ? "仅归档"
        : record.email_status === "failed"
          ? "投递失败"
          : "待投递";

  return `<article class="card">
    <div class="masthead">
      <div class="masthead-kicker">ISSUE · ${escapeHtml(content.displayDate)}</div>
      <h1>${escapeHtml(content.headline)}</h1>
      <div class="masthead-meta">
        <span>GitHub ${content.github.length} 条 · AI ${content.ai.length} 条 · 时事 ${content.news.length} 条</span>
        <span>模型：${escapeHtml(record.llm_model)}</span>
        <span>状态：${emailBadge}</span>
        <a href="/digest/${escapeHtml(content.digestDate)}/email" style="color:#93c5fd;text-decoration:none;">查看邮件版 →</a>
      </div>
    </div>
    <div class="article-body">
      <div class="lead-box">
        <div class="lead-label">今日总览 · EDITOR'S BRIEF</div>
        <p>${escapeHtml(content.editorLead)}</p>
      </div>

      <div class="section-nav">
        ${content.github.length > 0 ? `<a class="pill-link" href="#sec-github">GitHub 热点 (${content.github.length})</a>` : ""}
        ${content.ai.length > 0 ? `<a class="pill-link" href="#sec-ai">AI 前沿 (${content.ai.length})</a>` : ""}
        ${content.news.length > 0 ? `<a class="pill-link" href="#sec-news">全球时事 (${content.news.length})</a>` : ""}
      </div>

      ${
        content.github.length > 0
          ? `<section id="sec-github" class="section-block sec-gh">
              <div class="section-kicker">Section 01 · Open Source</div>
              <h2 class="section-title">GitHub 热点开源项目</h2>
              ${content.github.map(renderGithubItemWeb).join("")}
            </section>`
          : ""
      }

      ${
        content.ai.length > 0
          ? `<section id="sec-ai" class="section-block sec-ai">
              <div class="section-kicker">Section 02 · Artificial Intelligence</div>
              <h2 class="section-title">AI 前沿动态与论文</h2>
              ${content.ai.map((item) => renderNewsItemWeb(item, "tag-ai", "--accent-ai")).join("")}
            </section>`
          : ""
      }

      ${
        content.news.length > 0
          ? `<section id="sec-news" class="section-block sec-news">
              <div class="section-kicker">Section 03 · World &amp; Macro</div>
              <h2 class="section-title">全球时事与财经要闻</h2>
              ${content.news.map((item) => renderNewsItemWeb(item, "tag-news", "--accent-news")).join("")}
            </section>`
          : ""
      }

      <section class="takeaway-box">
        <div class="takeaway-label">主编洞察 · DAILY TAKEAWAY</div>
        <p>${escapeHtml(content.dailyTakeaway)}</p>
      </section>
    </div>
  </article>`;
}

export function renderHomePage(params: {
  siteTitle: string;
  siteSubtitle: string;
  latest: { record: DigestRecord; content: DigestContent } | null;
  recent: DigestSummaryRow[];
  totalIssues: number;
}): string {
  if (!params.latest) {
    return renderLayout({
      pageTitle: "最新一期",
      siteTitle: params.siteTitle,
      siteSubtitle: params.siteSubtitle,
      activeNav: "home",
      bodyHtml: `<div class="empty-state">
        <h2>还没有生成第一期简报</h2>
        <p>定时任务将在每天北京时间早 8:00 自动执行并推送到你的邮箱。你也可以通过管理员 API 立即触发一次试跑：</p>
        <div class="code-pill">POST /api/admin/trigger (Authorization: Bearer &lt;ADMIN_TOKEN&gt;)</div>
      </div>`,
    });
  }

  const railHtml = `<aside class="rail-card">
    <h3 class="rail-title">近期简报（共 ${params.totalIssues} 期）</h3>
    ${params.recent
      .map(
        (item) => `<a class="rail-item" href="/digest/${escapeHtml(item.digest_date)}">
          <div class="rail-date">${escapeHtml(item.digest_date)} · ${item.item_count} 条</div>
          <div class="rail-headline">${escapeHtml(item.headline)}</div>
        </a>`
      )
      .join("")}
    <div style="margin-top:14px;">
      <a class="btn" style="width:100%;text-align:center;" href="/archive">查看全部归档 →</a>
    </div>
  </aside>`;

  return renderLayout({
    pageTitle: params.latest.content.headline,
    siteTitle: params.siteTitle,
    siteSubtitle: params.siteSubtitle,
    activeNav: "home",
    bodyHtml: `<div class="grid-layout">
      <div>${renderDigestArticleCard(params.latest.record, params.latest.content)}</div>
      ${railHtml}
    </div>`,
  });
}

export function renderDigestDetailPage(params: {
  siteTitle: string;
  siteSubtitle: string;
  record: DigestRecord;
  content: DigestContent;
  prevDate: string | null;
  nextDate: string | null;
}): string {
  const pagerHtml = `<div class="pager">
    <div>${params.prevDate ? `<a class="btn" href="/digest/${escapeHtml(params.prevDate)}">← 上一期 (${escapeHtml(params.prevDate)})</a>` : ""}</div>
    <a class="btn" href="/archive">全部归档</a>
    <div>${params.nextDate ? `<a class="btn" href="/digest/${escapeHtml(params.nextDate)}">下一期 (${escapeHtml(params.nextDate)}) →</a>` : ""}</div>
  </div>`;

  return renderLayout({
    pageTitle: `${params.content.digestDate} · ${params.content.headline}`,
    siteTitle: params.siteTitle,
    siteSubtitle: params.siteSubtitle,
    activeNav: "archive",
    bodyHtml: `<div style="max-width:820px;margin:0 auto;">
      ${renderDigestArticleCard(params.record, params.content)}
      ${pagerHtml}
    </div>`,
  });
}

export function renderArchivePage(params: {
  siteTitle: string;
  siteSubtitle: string;
  items: DigestSummaryRow[];
  total: number;
  page: number;
  pageSize: number;
  query: string;
}): string {
  const totalPages = Math.max(1, Math.ceil(params.total / params.pageSize));
  const heading = params.query
    ? `搜索 “${escapeHtml(params.query)}” 的结果（共 ${params.total} 期）`
    : `历史简报归档（共 ${params.total} 期）`;

  const listHtml =
    params.items.length === 0
      ? `<div class="empty-state">
          <h2>暂无匹配的简报记录</h2>
          <p>${params.query ? "换个关键词试试，或返回查看全部历史简报。" : "等待第一期简报生成后，这里会自动沉淀所有历史期次。"}</p>
          ${params.query ? `<a class="btn" href="/archive">清空搜索条件</a>` : ""}
        </div>`
      : `<div class="archive-list">
          ${params.items
            .map(
              (item) => `<a class="archive-card" href="/digest/${escapeHtml(item.digest_date)}">
                <div class="archive-meta">
                  <span><strong>${escapeHtml(item.digest_date)}</strong> · 共 ${item.item_count} 条精选</span>
                  <span>${escapeHtml(item.llm_model)}</span>
                </div>
                <h2 class="archive-title">${escapeHtml(item.headline)}</h2>
                <p class="archive-lead">${escapeHtml(item.editor_lead)}</p>
              </a>`
            )
            .join("")}
        </div>`;

  const querySuffix = params.query ? `&q=${encodeURIComponent(params.query)}` : "";
  const pagerHtml =
    totalPages > 1
      ? `<div class="pager">
          <div>${params.page > 1 ? `<a class="btn" href="/archive?page=${params.page - 1}${querySuffix}">← 上一页</a>` : ""}</div>
          <span style="font-size:13px;color:var(--ink-muted);">第 ${params.page} / ${totalPages} 页</span>
          <div>${params.page < totalPages ? `<a class="btn" href="/archive?page=${params.page + 1}${querySuffix}">下一页 →</a>` : ""}</div>
        </div>`
      : "";

  return renderLayout({
    pageTitle: params.query ? `搜索：${params.query}` : "历史归档",
    siteTitle: params.siteTitle,
    siteSubtitle: params.siteSubtitle,
    activeNav: "archive",
    searchQuery: params.query,
    bodyHtml: `<div style="max-width:820px;margin:0 auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <h1 style="margin:0;font-size:24px;font-weight:800;">${heading}</h1>
        ${params.query ? `<a class="btn" href="/archive">查看全部</a>` : ""}
      </div>
      ${listHtml}
      ${pagerHtml}
    </div>`,
  });
}

export function renderNotFoundPage(params: {
  siteTitle: string;
  siteSubtitle: string;
  message: string;
}): string {
  return renderLayout({
    pageTitle: "未找到内容",
    siteTitle: params.siteTitle,
    siteSubtitle: params.siteSubtitle,
    activeNav: "archive",
    bodyHtml: `<div class="empty-state">
      <h2>404 · 未找到对应期次</h2>
      <p>${escapeHtml(params.message)}</p>
      <a class="btn" href="/">返回最新一期</a>
    </div>`,
  });
}
