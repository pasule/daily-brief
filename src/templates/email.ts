import type { DigestContent, VerifiedGithubItem, VerifiedNewsItem } from "../types";
import { escapeHtml } from "../utils/text";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

function renderTagChips(tags: string[], bg: string, color: string): string {
  if (tags.length === 0) return "";
  return tags
    .map(
      (tag) =>
        `<span style="display:inline-block;padding:2px 8px;margin-right:6px;margin-bottom:4px;font-size:11px;font-weight:600;line-height:1.4;border-radius:999px;background:${bg};color:${color};">${escapeHtml(tag)}</span>`
    )
    .join("");
}

function renderGithubCardHtml(item: VerifiedGithubItem): string {
  const statsParts: string[] = [];
  if (item.language) statsParts.push(escapeHtml(item.language));
  if (item.stars !== undefined) {
    statsParts.push(`★ ${item.stars.toLocaleString("en-US")}`);
  }
  if (item.todayStars !== undefined) {
    statsParts.push(`今日 +${item.todayStars.toLocaleString("en-US")}`);
  }

  return `
    <div style="padding:16px 0;border-bottom:1px solid #eceef2;">
      <div style="margin-bottom:6px;">
        <a href="${escapeHtml(item.url)}" style="font-size:16px;font-weight:700;color:#111827;text-decoration:none;word-break:break-word;">${escapeHtml(item.name)}</a>
        ${
          statsParts.length > 0
            ? `<div style="margin-top:4px;font-size:12px;color:#6366f1;font-weight:600;">${statsParts.join(" · ")}</div>`
            : ""
        }
      </div>
      <div style="font-size:14px;font-weight:600;color:#1f2937;margin-bottom:6px;line-height:1.55;">
        ${escapeHtml(item.tagline)}
      </div>
      <div style="font-size:14px;color:#4b5563;line-height:1.68;margin-bottom:8px;">
        ${escapeHtml(item.highlights)}
      </div>
      <div style="margin-top:6px;">
        ${renderTagChips(item.tags, "#eef2ff", "#4338ca")}
        <a href="${escapeHtml(item.url)}" style="font-size:12px;color:#4f46e5;text-decoration:none;font-weight:600;">查看仓库 →</a>
      </div>
    </div>
  `;
}

function renderNewsCardHtml(
  item: VerifiedNewsItem,
  accentColor: string,
  chipBg: string,
  chipColor: string
): string {
  return `
    <div style="padding:16px 0;border-bottom:1px solid #eceef2;">
      <div style="margin-bottom:6px;">
        <a href="${escapeHtml(item.url)}" style="font-size:16px;font-weight:700;color:#111827;text-decoration:none;line-height:1.45;">${escapeHtml(item.title)}</a>
      </div>
      <div style="font-size:14px;color:#374151;line-height:1.7;margin-bottom:8px;">
        ${escapeHtml(item.summary)}
      </div>
      <div style="font-size:13px;color:#4b5563;line-height:1.65;padding:9px 12px;background:#f8fafc;border-left:3px solid ${accentColor};border-radius:0 6px 6px 0;margin-bottom:8px;">
        <strong style="color:#111827;">观察：</strong>${escapeHtml(item.impact)}
      </div>
      <div style="font-size:12px;color:#6b7280;">
        ${renderTagChips(item.tags, chipBg, chipColor)}
        <span style="margin-right:8px;">来源：${escapeHtml(item.source)}</span>
        <a href="${escapeHtml(item.url)}" style="color:${accentColor};text-decoration:none;font-weight:600;">阅读原文 →</a>
      </div>
    </div>
  `;
}

export function renderDigestEmail(
  content: DigestContent,
  options: { siteTitle: string; siteSubtitle: string; siteUrl: string }
): RenderedEmail {
  const cleanSiteUrl = options.siteUrl.replace(/\/+$/, "");
  const permalink = `${cleanSiteUrl}/digest/${content.digestDate}`;
  const archiveUrl = `${cleanSiteUrl}/archive`;
  const subject = `[${options.siteTitle}] ${content.digestDate} · ${content.headline}`;

  const githubHtml =
    content.github.length > 0
      ? `
        <div style="margin-top:28px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#4f46e5;margin-bottom:4px;">SECTION 01 · OPEN SOURCE</div>
          <h2 style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;border-bottom:2px solid #4f46e5;padding-bottom:8px;">GitHub 热点项目</h2>
          ${content.github.map(renderGithubCardHtml).join("")}
        </div>
      `
      : "";

  const aiHtml =
    content.ai.length > 0
      ? `
        <div style="margin-top:32px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#059669;margin-bottom:4px;">SECTION 02 · ARTIFICIAL INTELLIGENCE</div>
          <h2 style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;border-bottom:2px solid #059669;padding-bottom:8px;">AI 前沿动态</h2>
          ${content.ai.map((item) => renderNewsCardHtml(item, "#059669", "#ecfdf5", "#047857")).join("")}
        </div>
      `
      : "";

  const newsHtml =
    content.news.length > 0
      ? `
        <div style="margin-top:32px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#d97706;margin-bottom:4px;">SECTION 03 · WORLD &amp; MACRO</div>
          <h2 style="margin:0 0 8px 0;font-size:20px;font-weight:800;color:#111827;border-bottom:2px solid #d97706;padding-bottom:8px;">全球时事要闻</h2>
          ${content.news.map((item) => renderNewsCardHtml(item, "#d97706", "#fffbeb", "#b45309")).join("")}
        </div>
      `
      : "";

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Segoe UI',Roboto,sans-serif;color:#111827;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f4f6;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:660px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
          <!-- Masthead -->
          <tr>
            <td style="background:#0f172a;padding:28px 32px;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#94a3b8;font-weight:600;">
                ${escapeHtml(options.siteTitle)} · ${escapeHtml(content.displayDate)}
              </div>
              <h1 style="margin:10px 0 10px 0;font-size:24px;line-height:1.35;font-weight:800;color:#ffffff;">
                ${escapeHtml(content.headline)}
              </h1>
              <div style="font-size:13px;color:#cbd5e1;">
                ${escapeHtml(options.siteSubtitle)} · GitHub ${content.github.length} 条 · AI ${content.ai.length} 条 · 时事 ${content.news.length} 条
              </div>
            </td>
          </tr>

          <!-- Editor's Lead -->
          <tr>
            <td style="padding:26px 32px 10px 32px;">
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;">
                <div style="font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;letter-spacing:0.04em;">今日总览</div>
                <p style="margin:0;font-size:15px;line-height:1.75;color:#1e293b;">
                  ${escapeHtml(content.editorLead)}
                </p>
              </div>
            </td>
          </tr>

          <!-- Main Sections -->
          <tr>
            <td style="padding:4px 32px 24px 32px;">
              ${githubHtml}
              ${aiHtml}
              ${newsHtml}

              <!-- Daily Takeaway -->
              <div style="margin-top:32px;padding:18px 20px;background:#0f172a;color:#f8fafc;border-radius:10px;">
                <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#38bdf8;margin-bottom:6px;">主编洞察 · DAILY TAKEAWAY</div>
                <p style="margin:0;font-size:14px;line-height:1.75;color:#e2e8f0;">
                  ${escapeHtml(content.dailyTakeaway)}
                </p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 32px 28px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;font-size:12px;color:#6b7280;line-height:1.7;">
              <div>
                <a href="${escapeHtml(permalink)}" style="color:#111827;font-weight:600;text-decoration:none;">网页版阅读本期</a>
                &nbsp;·&nbsp;
                <a href="${escapeHtml(archiveUrl)}" style="color:#4b5563;text-decoration:none;">浏览历史归档</a>
              </div>
              <div style="margin-top:6px;color:#9ca3af;">
                由 Cloudflare Workers + Workflows + Workers AI 自动生成并投递
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines: string[] = [
    `${options.siteTitle} — ${content.displayDate}`,
    `${content.headline}`,
    "=".repeat(48),
    "",
    "【今日总览】",
    content.editorLead,
    "",
  ];

  if (content.github.length > 0) {
    textLines.push("【一、GitHub 热点项目】", "");
    content.github.forEach((item, idx) => {
      const stats = [
        item.language,
        item.stars !== undefined ? `Stars: ${item.stars}` : undefined,
        item.todayStars !== undefined ? `今日 +${item.todayStars}` : undefined,
      ]
        .filter(Boolean)
        .join(" | ");
      textLines.push(`${idx + 1}. ${item.name}${stats ? ` (${stats})` : ""}`);
      textLines.push(`   定位：${item.tagline}`);
      textLines.push(`   亮点：${item.highlights}`);
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  if (content.ai.length > 0) {
    textLines.push("【二、AI 前沿动态】", "");
    content.ai.forEach((item, idx) => {
      textLines.push(`${idx + 1}. ${item.title} [${item.source}]`);
      textLines.push(`   摘要：${item.summary}`);
      textLines.push(`   观察：${item.impact}`);
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  if (content.news.length > 0) {
    textLines.push("【三、全球时事要闻】", "");
    content.news.forEach((item, idx) => {
      textLines.push(`${idx + 1}. ${item.title} [${item.source}]`);
      textLines.push(`   要点：${item.summary}`);
      textLines.push(`   观察：${item.impact}`);
      textLines.push(`   链接：${item.url}`);
      textLines.push("");
    });
  }

  textLines.push(
    "【主编洞察】",
    content.dailyTakeaway,
    "",
    "-".repeat(48),
    `网页版阅读：${permalink}`,
    `历史归档：${archiveUrl}`
  );

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}
