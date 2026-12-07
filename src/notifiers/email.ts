import type { AppEnv } from "../types";

export interface EmailPayload {
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  provider: string;
  messageId: string | null;
  recipients: string[];
}

function parseRecipients(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[;,]/)
    .map((addr) => addr.trim())
    .filter((addr) => addr.includes("@"));
}

async function sendViaCloudflareEmailService(
  env: AppEnv,
  recipients: string[],
  payload: EmailPayload
): Promise<EmailSendResult> {
  const fromEmail = env.EMAIL_FROM?.trim();
  if (!fromEmail || !fromEmail.includes("@")) {
    throw new Error("EMAIL_FROM is not configured with a valid sender address");
  }

  const fromName = env.EMAIL_FROM_NAME?.trim();
  const toValue = recipients.length === 1 ? recipients[0]! : recipients;

  // Use Cloudflare Email Service Workers binding (`send_email`)
  const response = await env.EMAIL.send({
    to: toValue,
    from: fromName ? { email: fromEmail, name: fromName } : fromEmail,
    subject: payload.subject,
    html: payload.html,
    text: payload.text,
  });

  const messageId =
    response && typeof response === "object" && "messageId" in response
      ? String((response as { messageId?: unknown }).messageId ?? "")
      : null;

  return {
    provider: "cloudflare",
    messageId: messageId || null,
    recipients,
  };
}

async function sendViaResend(
  env: AppEnv,
  recipients: string[],
  payload: EmailPayload
): Promise<EmailSendResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const fromEmail = env.EMAIL_FROM?.trim() || "onboarding@resend.dev";
  const fromName = env.EMAIL_FROM_NAME?.trim();
  const fromHeader = fromName ? `${fromName} <${fromEmail}>` : fromEmail;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromHeader,
      to: recipients,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend API HTTP ${response.status}: ${body.slice(0, 300)}`);
  }

  const data = (await response.json()) as { id?: string };
  return {
    provider: "resend",
    messageId: data.id ?? null,
    recipients,
  };
}

export async function sendDigestEmail(
  env: AppEnv,
  payload: EmailPayload
): Promise<EmailSendResult> {
  const recipients = parseRecipients(env.RECIPIENT_EMAIL);
  if (recipients.length === 0) {
    throw new Error(
      "RECIPIENT_EMAIL secret is not configured. Set it with `npx wrangler secret put RECIPIENT_EMAIL`."
    );
  }

  const provider = (env.EMAIL_PROVIDER || "cloudflare").toLowerCase();
  if (provider === "resend") {
    return sendViaResend(env, recipients, payload);
  }
  return sendViaCloudflareEmailService(env, recipients, payload);
}

/**
 * Best-effort alert email sent when the daily Workflow fails fatally.
 */
export async function sendFailureAlertEmail(
  env: AppEnv,
  details: { digestDate: string; workflowId: string; error: string }
): Promise<void> {
  try {
    const recipients = parseRecipients(env.RECIPIENT_EMAIL);
    if (recipients.length === 0) return;

    const subject = `[告警] ${env.SITE_TITLE || "每日热点简报"} ${details.digestDate} 生成失败`;
    const text = [
      `每日简报定时任务执行失败。`,
      `日期：${details.digestDate}`,
      `Workflow ID：${details.workflowId}`,
      `错误信息：${details.error}`,
      ``,
      `请登录 Cloudflare Dashboard -> Workflows / Workers Logs 查看详细堆栈。`,
    ].join("\n");

    const html = `<div style="font-family:sans-serif;line-height:1.6;color:#111827;">
      <h2 style="color:#dc2626;">每日简报任务执行失败</h2>
      <p><strong>日期：</strong>${details.digestDate}</p>
      <p><strong>Workflow ID：</strong><code>${details.workflowId}</code></p>
      <pre style="background:#fef2f2;border:1px solid #fecaca;padding:12px;border-radius:8px;white-space:pre-wrap;">${details.error}</pre>
    </div>`;

    await sendDigestEmail(env, { subject, html, text });
  } catch (alertErr) {
    console.error(
      JSON.stringify({
        message: "failure_alert_email_failed",
        error: alertErr instanceof Error ? alertErr.message : String(alertErr),
      })
    );
  }
}
