import type {
  Category,
  DigestContent,
  DigestHistoryStat,
  DigestRecord,
  RawItem,
  RepoTrendSeries,
  VerifiedGithubItem,
  WorkflowRunRecord,
} from "../types";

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

export async function saveRepoSnapshots(
  db: D1Database,
  repos: Array<Pick<VerifiedGithubItem, "name" | "stars" | "todayStars" | "forks" | "language" | "license" | "url">>,
  snapshotDate: string
): Promise<void> {
  if (repos.length === 0) return;

  const stmt = db.prepare(
    `INSERT INTO repo_snapshots (repo_name, snapshot_date, stars, today_stars, forks, language, license, url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(repo_name, snapshot_date) DO UPDATE SET
       stars = COALESCE(excluded.stars, repo_snapshots.stars),
       today_stars = COALESCE(excluded.today_stars, repo_snapshots.today_stars),
       forks = COALESCE(excluded.forks, repo_snapshots.forks),
       language = COALESCE(excluded.language, repo_snapshots.language),
       license = COALESCE(excluded.license, repo_snapshots.license),
       url = excluded.url,
       recorded_at = datetime('now')`
  );

  const chunkSize = 40;
  for (let i = 0; i < repos.length; i += chunkSize) {
    const chunk = repos.slice(i, i + chunkSize);
    await db.batch(
      chunk.map((repo) =>
        stmt.bind(
          repo.name,
          snapshotDate,
          repo.stars ?? null,
          repo.todayStars ?? null,
          repo.forks ?? null,
          repo.language ?? null,
          repo.license ?? null,
          repo.url
        )
      )
    );
  }
}

interface RepoSnapshotRow {
  repo_name: string;
  snapshot_date: string;
  stars: number | null;
  today_stars: number | null;
  forks: number | null;
  language: string | null;
  url: string;
}

/**
 * Fetches multi-day star & daily-growth history for a specific set of repositories
 * (up to `days` calendar days ending at `endDate`).
 */
export async function getRepoStarHistory(
  db: D1Database,
  repoNames: string[],
  endDate: string,
  days = 7
): Promise<RepoTrendSeries[]> {
  if (repoNames.length === 0) return [];
  const uniqueNames = [...new Set(repoNames)].slice(0, 10);
  const placeholders = uniqueNames.map(() => "?").join(", ");

  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  const startDate = Number.isNaN(endMs)
    ? "1970-01-01"
    : new Date(endMs - Math.max(1, days - 1) * 86_400_000).toISOString().slice(0, 10);

  try {
    const { results } = await db
      .prepare(
        `SELECT repo_name, snapshot_date, stars, today_stars, forks, language, url
         FROM repo_snapshots
         WHERE repo_name IN (${placeholders})
           AND snapshot_date >= ?
           AND snapshot_date <= ?
         ORDER BY snapshot_date ASC`
      )
      .bind(...uniqueNames, startDate, endDate)
      .all<RepoSnapshotRow>();

    const map = new Map<string, RepoTrendSeries>();
    for (const row of results ?? []) {
      let entry = map.get(row.repo_name);
      if (!entry) {
        entry = {
          repoName: row.repo_name,
          language: row.language ?? undefined,
          url: row.url,
          points: [],
        };
        map.set(row.repo_name, entry);
      }
      entry.points.push({
        date: row.snapshot_date,
        stars: row.stars ?? 0,
        todayStars: row.today_stars ?? 0,
        forks: row.forks ?? undefined,
      });
    }

    return uniqueNames
      .map((name) => map.get(name))
      .filter((entry): entry is RepoTrendSeries => Boolean(entry && entry.points.length > 0));
  } catch {
    // Graceful degradation if migration 0002 has not been applied yet on a remote DB
    return [];
  }
}

export async function getTopTrackedRepos(
  db: D1Database,
  limit = 12
): Promise<
  Array<{
    repoName: string;
    latestDate: string;
    stars: number;
    todayStars: number;
    forks: number | null;
    language: string | null;
    license: string | null;
    url: string;
    appearances: number;
  }>
> {
  try {
    const { results } = await db
      .prepare(
        `SELECT
           repo_name,
           MAX(snapshot_date) AS latest_date,
           MAX(COALESCE(stars, 0)) AS stars,
           MAX(COALESCE(today_stars, 0)) AS today_stars,
           MAX(forks) AS forks,
           MAX(language) AS language,
           MAX(license) AS license,
           MAX(url) AS url,
           COUNT(*) AS appearances
         FROM repo_snapshots
         GROUP BY repo_name
         ORDER BY latest_date DESC, today_stars DESC, stars DESC
         LIMIT ?`
      )
      .bind(Math.min(30, Math.max(1, limit)))
      .all<{
        repo_name: string;
        latest_date: string;
        stars: number;
        today_stars: number;
        forks: number | null;
        language: string | null;
        license: string | null;
        url: string;
        appearances: number;
      }>();

    return (results ?? []).map((r) => ({
      repoName: r.repo_name,
      latestDate: r.latest_date,
      stars: r.stars,
      todayStars: r.today_stars,
      forks: r.forks,
      language: r.language,
      license: r.license,
      url: r.url,
      appearances: r.appearances,
    }));
  } catch {
    return [];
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
    (params.content.tech?.length ?? 0) +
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

export async function getIssueNumber(
  db: D1Database,
  digestDate: string
): Promise<number> {
  const row = await db
    .prepare("SELECT COUNT(*) AS count FROM digests WHERE digest_date <= ?")
    .bind(digestDate)
    .first<{ count: number }>();
  return Math.max(1, row?.count ?? 1);
}

export async function getNextIssueNumber(
  db: D1Database,
  digestDate: string
): Promise<number> {
  const existing = await db
    .prepare("SELECT COUNT(*) AS count FROM digests WHERE digest_date < ?")
    .bind(digestDate)
    .first<{ count: number }>();
  return (existing?.count ?? 0) + 1;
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

export async function getDigestHistoryStats(
  db: D1Database,
  limit = 14
): Promise<DigestHistoryStat[]> {
  const { results } = await db
    .prepare(
      `SELECT digest_date, headline, content_json
       FROM digests
       ORDER BY digest_date DESC
       LIMIT ?`
    )
    .bind(Math.min(30, Math.max(1, limit)))
    .all<{ digest_date: string; headline: string; content_json: string }>();

  const stats: DigestHistoryStat[] = [];
  for (const row of (results ?? []).reverse()) {
    try {
      const content = JSON.parse(row.content_json) as DigestContent;
      const githubCount = content.github?.length ?? 0;
      const aiCount = content.ai?.length ?? 0;
      const techCount = content.tech?.length ?? 0;
      const newsCount = content.news?.length ?? 0;
      const totalTodayStars = (content.github ?? []).reduce(
        (sum, item) => sum + (item.todayStars ?? 0),
        0
      );
      stats.push({
        digestDate: row.digest_date,
        headline: row.headline,
        githubCount,
        aiCount,
        techCount,
        newsCount,
        totalItems: githubCount + aiCount + techCount + newsCount,
        totalTodayStars,
      });
    } catch {
      // Skip malformed rows
    }
  }
  return stats;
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
    github: content.github?.length ?? 0,
    ai: content.ai?.length ?? 0,
    tech: content.tech?.length ?? 0,
    news: content.news?.length ?? 0,
  };
}
