import type {
  ArchiveListResponse,
  DigestDetailResponse,
  LatestDigestResponse,
  StudyBankResponse,
  TrendsAnalyticsResponse,
} from "@/types/digest";

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200) || res.statusText}`);
  }
  return (await res.json()) as T;
}

export function fetchLatestDigest(signal?: AbortSignal): Promise<LatestDigestResponse> {
  return fetchJson<LatestDigestResponse>("/api/digests/latest", signal);
}

export function fetchDigestByDate(
  date: string,
  signal?: AbortSignal
): Promise<DigestDetailResponse> {
  return fetchJson<DigestDetailResponse>(
    `/api/digests/${encodeURIComponent(date)}`,
    signal
  );
}

export function fetchArchiveDigests(
  params: { query?: string; limit?: number; offset?: number },
  signal?: AbortSignal
): Promise<ArchiveListResponse> {
  const sp = new URLSearchParams();
  if (params.query) sp.set("q", params.query);
  if (params.limit !== undefined) sp.set("limit", String(params.limit));
  if (params.offset !== undefined) sp.set("offset", String(params.offset));
  const qs = sp.toString();
  return fetchJson<ArchiveListResponse>(`/api/digests${qs ? `?${qs}` : ""}`, signal);
}

export function fetchTrendsAnalytics(
  signal?: AbortSignal
): Promise<TrendsAnalyticsResponse> {
  return fetchJson<TrendsAnalyticsResponse>("/api/trends", signal);
}

export function fetchStudyBank(
  date?: string,
  signal?: AbortSignal
): Promise<StudyBankResponse> {
  const qs = date ? `?date=${encodeURIComponent(date)}` : "";
  return fetchJson<StudyBankResponse>(`/api/study/bank${qs}`, signal);
}
