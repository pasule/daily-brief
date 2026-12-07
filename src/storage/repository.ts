import type { Category, DigestContent, DigestRecord, RawItem, WorkflowRunRecord } from "../types";

export async function getRecentSeenHashes(
  db: D1Database,
  dedupDays: number
): Promise<Set<string>> {
  const cutoff = new Date(Date.now() - dedupDays * 86_400_000)
    .toISOString()
    .replace("T", " ")
    .slice(0, 19);

  const { results } = await db
    .prepare("SELECT url_hash FROM seen_items WHERE first_seen_at >= ?")
    .bind(cutoff)
    .all<{ url_hash: string }>();

  return new Set((results ?? []).map((row) => row.url_hash));
}

export async function markItemsSeen(
  db: D1Database,
  items: RawItem[],
  digestDate: string
): Promise<void> {
  if (items.length === 0) return;

  const stmt = db.prepare(
    `INSERT INTO seen_items (url_hash, canonical_url, title, category, source, last_digest_date)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(url_hash) DO UPDATE SET
       last_digest_date = excluded.last_digest_date,
       title = excluded.title`
  );

  // Batch in chunks of 50 to stay well within D1 batch limits
  const chunkSize = 50;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    await db.batch(
      chunk.map((item) =>
        stmt.bind(
          item.urlHash,
          item.canonicalUrl,
          item.title,
          item.category,
          item.source,
          digestDate
        )
      )
    );
  }
}

export async function saveDigest(
  db: D1Database,
  params: {
    id: string;
    content: DigestContent;
    htmlContent: string;
    textContent: string;
    llmProvider: string;
    llmModel: string;
    workflowInstanceId?: string;
    emailStatus?: DigestRecord["email_status"];
  }
): Promise<void> {
  const itemCount =
    params.content.github.length +
    params.content.ai.length +
    params.content.news.length;

  await db
    .prepare(
      `INSERT INTO digests (
        id, digest_date, headline, editor_lead, content_json,
        html_content, text_content, item_count, llm_provider, llm_model,
        email_status, workflow_instance_id, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(digest_date) DO UPDATE SET
        headline = excluded.headline,
        editor_lead = excluded.editor_lead,
        content_json = excluded.content_json,
        html_content = excluded.html_content,
        text_content = excluded.text_content,
        item_count = excluded.item_count,
        llm_provider = excluded.llm_provider,
        llm_model = excluded.llm_model,
        email_status = excluded.email_status,
        workflow_instance_id = excluded.workflow_instance_id,
        updated_at = datetime('now')`
    )
    .bind(
      params.id,
      params.content.digestDate,
      params.content.headline,
      params.content.editorLead,
      JSON.stringify(params.content),
      params.htmlContent,
      params.textContent,
      itemCount,
      params.llmProvider,
      params.llmModel,
      params.emailStatus ?? "pending",
      params.workflowInstanceId ?? null
    )
    .run();
}

export async function updateDigestEmailStatus(
  db: D1Database,
  digestDate: string,
  status: DigestRecord["email_status"],
  messageId?: string | null,
  error?: string | null
): Promise<void> {
  await db
    .prepare(
      `UPDATE digests
       SET email_status = ?, email_message_id = ?, email_error = ?, updated_at = datetime('now')
       WHERE digest_date = ?`
    )
    .bind(status, messageId ?? null, error ?? null, digestDate)
    .run();
}

export async function getLatestDigest(db: D1Database): Promise<DigestRecord | null> {
  const row = await db
    .prepare("SELECT * FROM digests ORDER BY digest_date DESC LIMIT 1")
    .first<DigestRecord>();
  return row ?? null;
}

export async function getDigestByDate(
  db: D1Database,
  digestDate: string
): Promise<DigestRecord | null> {
  const row = await db
    .prepare("SELECT * FROM digests WHERE digest_date = ? LIMIT 1")
    .bind(digestDate)
    .first<DigestRecord>();
  return row ?? null;
}

export interface DigestSummaryRow {
  id: string;
  digest_date: string;
  headline: string;
  editor_lead: string;
  item_count: number;
  email_status: string;
  llm_provider: string;
  llm_model: string;
  created_at: string;
}

export async function listDigests(
  db: D1Database,
  options: { limit?: number; offset?: number; query?: string } = {}
): Promise<{ items: DigestSummaryRow[]; total: number }> {
  const limit = Math.min(50, Math.max(1, options.limit ?? 20));
  const offset = Math.max(0, options.offset ?? 0);
  const q = options.query?.trim();

  if (q) {
    const likePattern = `%${q}%`;
    const [rowsResult, countResult] = await Promise.all([
      db
        .prepare(
          `SELECT id, digest_date, headline, editor_lead, item_count, email_status, llm_provider, llm_model, created_at
           FROM digests
           WHERE headline LIKE ? OR editor_lead LIKE ? OR text_content LIKE ? OR digest_date LIKE ?
           ORDER BY digest_date DESC
           LIMIT ? OFFSET ?`
        )
        .bind(likePattern, likePattern, likePattern, likePattern, limit, offset)
        .all<DigestSummaryRow>(),
      db
        .prepare(
          `SELECT COUNT(*) as total
           FROM digests
           WHERE headline LIKE ? OR editor_lead LIKE ? OR text_content LIKE ? OR digest_date LIKE ?`
        )
        .bind(likePattern, likePattern, likePattern, likePattern)
        .first<{ total: number }>(),
    ]);

    return {
      items: rowsResult.results ?? [],
      total: countResult?.total ?? 0,
    };
  }

  const [rowsResult, countResult] = await Promise.all([
    db
      .prepare(
        `SELECT id, digest_date, headline, editor_lead, item_count, email_status, llm_provider, llm_model, created_at
         FROM digests
         ORDER BY digest_date DESC
         LIMIT ? OFFSET ?`
      )
      .bind(limit, offset)
      .all<DigestSummaryRow>(),
    db.prepare("SELECT COUNT(*) as total FROM digests").first<{ total: number }>(),
  ]);

  return {
    items: rowsResult.results ?? [],
    total: countResult?.total ?? 0,
  };
}

export async function getAdjacentDigestDates(
  db: D1Database,
  digestDate: string
): Promise<{ prevDate: string | null; nextDate: string | null }> {
  const [prevRow, nextRow] = await Promise.all([
    db
      .prepare(
        "SELECT digest_date FROM digests WHERE digest_date < ? ORDER BY digest_date DESC LIMIT 1"
      )
      .bind(digestDate)
      .first<{ digest_date: string }>(),
    db
      .prepare(
        "SELECT digest_date FROM digests WHERE digest_date > ? ORDER BY digest_date ASC LIMIT 1"
      )
      .bind(digestDate)
      .first<{ digest_date: string }>(),
  ]);

  return {
    prevDate: prevRow?.digest_date ?? null,
    nextDate: nextRow?.digest_date ?? null,
  };
}

export async function recordWorkflowRunStart(
  db: D1Database,
  id: string,
  digestDate: string,
  triggerType: "cron" | "manual"
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO workflow_runs (id, digest_date, trigger_type, status)
       VALUES (?, ?, ?, 'running')
       ON CONFLICT(id) DO UPDATE SET status = 'running'`
    )
    .bind(id, digestDate, triggerType)
    .run();
}

export async function finishWorkflowRun(
  db: D1Database,
  id: string,
  status: "succeeded" | "failed",
  stats?: Record<string, unknown>,
  errorMessage?: string | null
): Promise<void> {
  await db
    .prepare(
      `UPDATE workflow_runs
       SET status = ?, stats_json = ?, error_message = ?, finished_at = datetime('now')
       WHERE id = ?`
    )
    .bind(status, stats ? JSON.stringify(stats) : null, errorMessage ?? null, id)
    .run();
}

export async function listWorkflowRuns(
  db: D1Database,
  limit = 20
): Promise<WorkflowRunRecord[]> {
  const { results } = await db
    .prepare("SELECT * FROM workflow_runs ORDER BY started_at DESC LIMIT ?")
    .bind(Math.min(50, Math.max(1, limit)))
    .all<WorkflowRunRecord>();
  return results ?? [];
}

export function getCategoryCountsFromContent(
  content: DigestContent
): Record<Category, number> {
  return {
    github: content.github.length,
    ai: content.ai.length,
    news: content.news.length,
  };
}
