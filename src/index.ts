import { Hono } from "hono";
import { z } from "zod";
import { collectAiHotspots } from "./collectors/ai";
import { collectGithubHotspots } from "./collectors/github";
import { collectWorldNews } from "./collectors/news";
import { deduplicateAndRankCandidates } from "./pipeline/dedup";
import {
  getAdjacentDigestDates,
  getDigestByDate,
  getLatestDigest,
  getRecentSeenHashes,
  listDigests,
  listWorkflowRuns,
} from "./storage/repository";
import type { AppEnv, DigestContent, DigestWorkflowParams } from "./types";
import { timingSafeVerifyToken } from "./utils/crypto";
import { getDigestDate } from "./utils/date";
import {
  renderArchivePage,
  renderDigestDetailPage,
  renderHomePage,
  renderNotFoundPage,
} from "./web/pages";

export { DailyDigestWorkflow } from "./workflows/daily-digest";

const DATE_PARAM_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const TriggerBodySchema = z
  .object({
    digestDate: z.string().regex(DATE_PARAM_REGEX).optional(),
    dryRun: z.boolean().optional(),
    skipDedup: z.boolean().optional(),
  })
  .optional();

function parseDigestContent(json: string): DigestContent {
  return JSON.parse(json) as DigestContent;
}

function getSiteMeta(env: AppEnv) {
  return {
    siteTitle: env.SITE_TITLE || "每日热点简报",
    siteSubtitle: env.SITE_SUBTITLE || "GitHub · AI · 全球时事精选",
  };
}

const app = new Hono<{ Bindings: AppEnv }>();

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      message: "unhandled_http_error",
      path: c.req.path,
      method: c.req.method,
      error: err instanceof Error ? err.message : String(err),
    })
  );
  if (c.req.path.startsWith("/api/")) {
    return c.json({ error: "Internal server error" }, 500);
  }
  return c.text("Internal server error", 500);
});

// ==================== Public Web Archive Pages ====================

app.get("/", async (c) => {
  const meta = getSiteMeta(c.env);
  const [latestRecord, listResult] = await Promise.all([
    getLatestDigest(c.env.DB),
    listDigests(c.env.DB, { limit: 10, offset: 0 }),
  ]);

  const html = renderHomePage({
    ...meta,
    latest: latestRecord
      ? { record: latestRecord, content: parseDigestContent(latestRecord.content_json) }
      : null,
    recent: listResult.items,
    totalIssues: listResult.total,
  });

  return c.html(html);
});

app.get("/archive", async (c) => {
  const meta = getSiteMeta(c.env);
  const query = (c.req.query("q") ?? "").trim();
  const page = Math.max(1, Number.parseInt(c.req.query("page") ?? "1", 10) || 1);
  const pageSize = 15;
  const offset = (page - 1) * pageSize;

  const result = await listDigests(c.env.DB, { limit: pageSize, offset, query });
  const html = renderArchivePage({
    ...meta,
    items: result.items,
    total: result.total,
    page,
    pageSize,
    query,
  });

  return c.html(html);
});

app.get("/digest/:date", async (c) => {
  const meta = getSiteMeta(c.env);
  const date = c.req.param("date");
  if (!DATE_PARAM_REGEX.test(date)) {
    return c.html(
      renderNotFoundPage({
        ...meta,
        message: `日期格式无效（应为 YYYY-MM-DD）：${date}`,
      }),
      404
    );
  }

  const record = await getDigestByDate(c.env.DB, date);
  if (!record) {
    return c.html(
      renderNotFoundPage({
        ...meta,
        message: `尚未找到 ${date} 的简报归档。`,
      }),
      404
    );
  }

  const adjacent = await getAdjacentDigestDates(c.env.DB, date);
  const html = renderDigestDetailPage({
    ...meta,
    record,
    content: parseDigestContent(record.content_json),
    prevDate: adjacent.prevDate,
    nextDate: adjacent.nextDate,
  });

  return c.html(html);
});

app.get("/digest/:date/email", async (c) => {
  const date = c.req.param("date");
  if (!DATE_PARAM_REGEX.test(date)) {
    return c.text("Invalid date format", 400);
  }
  const record = await getDigestByDate(c.env.DB, date);
  if (!record) {
    return c.text("Digest not found", 404);
  }
  return c.html(record.html_content);
});

// ==================== Public JSON API ====================

app.get("/api/health", (c) => {
  return c.json({
    ok: true,
    service: "daily-brief",
    llmProvider: c.env.LLM_PROVIDER || "workers-ai",
    emailProvider: c.env.EMAIL_PROVIDER || "cloudflare",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/digests", async (c) => {
  const query = (c.req.query("q") ?? "").trim();
  const limit = Math.min(50, Math.max(1, Number.parseInt(c.req.query("limit") ?? "20", 10) || 20));
  const offset = Math.max(0, Number.parseInt(c.req.query("offset") ?? "0", 10) || 0);
  const result = await listDigests(c.env.DB, { limit, offset, query });
  return c.json(result);
});

app.get("/api/digests/:date", async (c) => {
  const date = c.req.param("date");
  if (!DATE_PARAM_REGEX.test(date)) {
    return c.json({ error: "Invalid date format, expected YYYY-MM-DD" }, 400);
  }
  const record = await getDigestByDate(c.env.DB, date);
  if (!record) {
    return c.json({ error: "Digest not found" }, 404);
  }
  return c.json({
    id: record.id,
    digestDate: record.digest_date,
    emailStatus: record.email_status,
    llmProvider: record.llm_provider,
    llmModel: record.llm_model,
    createdAt: record.created_at,
    content: parseDigestContent(record.content_json),
  });
});

// ==================== Admin API (Bearer ADMIN_TOKEN) ====================

app.use("/api/admin/*", async (c, next) => {
  const expectedToken = c.env.ADMIN_TOKEN?.trim();
  if (!expectedToken) {
    return c.json(
      { error: "ADMIN_TOKEN secret is not configured on this Worker" },
      503
    );
  }

  const authHeader = c.req.header("Authorization") ?? "";
  const providedToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  const valid = await timingSafeVerifyToken(providedToken, expectedToken);
  if (!valid) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  await next();
});

app.post("/api/admin/trigger", async (c) => {
  let rawBody: unknown = undefined;
  const contentLength = c.req.header("content-length");
  if (contentLength !== "0") {
    try {
      rawBody = await c.req.json();
    } catch {
      rawBody = undefined;
    }
  }

  const parsed = TriggerBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.issues },
      400
    );
  }

  const tzOffset = Number(c.env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
  const digestDate = parsed.data?.digestDate || getDigestDate(tzOffset);
  const workflowParams: DigestWorkflowParams = {
    triggerType: "manual",
    digestDate,
    dryRun: parsed.data?.dryRun ?? false,
    skipDedup: parsed.data?.skipDedup ?? false,
  };

  const instance = await c.env.DAILY_DIGEST_WORKFLOW.create({
    id: `manual-${digestDate}-${crypto.randomUUID().slice(0, 8)}`,
    params: workflowParams,
  });

  console.log(
    JSON.stringify({
      message: "manual_workflow_triggered",
      workflowId: instance.id,
      digestDate,
      dryRun: workflowParams.dryRun,
    })
  );

  return c.json(
    {
      accepted: true,
      workflowId: instance.id,
      params: workflowParams,
    },
    202
  );
});

app.get("/api/admin/workflows/:id", async (c) => {
  const id = c.req.param("id");
  const instance = await c.env.DAILY_DIGEST_WORKFLOW.get(id);
  const status = await instance.status();
  return c.json({ workflowId: id, status });
});

app.get("/api/admin/runs", async (c) => {
  const limit = Number.parseInt(c.req.query("limit") ?? "20", 10) || 20;
  const runs = await listWorkflowRuns(c.env.DB, limit);
  return c.json({ runs });
});

/**
 * Diagnostic endpoint to inspect live source collection and deduplication without
 * invoking LLM or sending email.
 */
app.get("/api/admin/sources/check", async (c) => {
  const dedupDays = Number(c.env.DEDUP_DAYS ?? "10") || 10;
  const [github, ai, news, seen] = await Promise.all([
    collectGithubHotspots(c.env.GITHUB_TOKEN),
    collectAiHotspots(),
    collectWorldNews(),
    getRecentSeenHashes(c.env.DB, dedupDays),
  ]);

  const candidates = deduplicateAndRankCandidates(
    { github: github.items, ai: ai.items, news: news.items },
    seen
  );

  return c.json({
    stats: candidates.stats,
    sources: {
      github: github.sourceStats,
      ai: ai.sourceStats,
      news: news.sourceStats,
    },
    sampleTitles: {
      github: candidates.github.slice(0, 5).map((i) => i.title),
      ai: candidates.ai.slice(0, 5).map((i) => i.title),
      news: candidates.news.slice(0, 5).map((i) => i.title),
    },
  });
});

export default {
  async fetch(request: Request, env: AppEnv, ctx: ExecutionContext): Promise<Response> {
    return app.fetch(request, env, ctx);
  },

  async scheduled(
    controller: ScheduledController,
    env: AppEnv,
    ctx: ExecutionContext
  ): Promise<void> {
    const tzOffset = Number(env.TIMEZONE_OFFSET_HOURS ?? "8") || 8;
    const digestDate = getDigestDate(tzOffset, new Date(controller.scheduledTime));
    const instanceId = `cron-${digestDate}-${crypto.randomUUID().slice(0, 6)}`;

    const task = (async () => {
      const instance = await env.DAILY_DIGEST_WORKFLOW.create({
        id: instanceId,
        params: {
          triggerType: "cron",
          digestDate,
          dryRun: false,
          skipDedup: false,
        },
      });
      console.log(
        JSON.stringify({
          message: "cron_workflow_started",
          cron: controller.cron,
          digestDate,
          workflowId: instance.id,
        })
      );
    })();

    ctx.waitUntil(task);
    await task;
  },
} satisfies ExportedHandler<AppEnv>;
