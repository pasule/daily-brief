import { COLLECTOR_LIMITS } from "../config/sources";

export interface BoundedFetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
  maxBytes?: number;
}

const DEFAULT_USER_AGENT =
  "DailyBriefBot/1.0 (+https://github.com/daily-brief; Cloudflare Workers)";

/**
 * Fetches text content with a strict timeout and streaming byte cap so oversized
 * upstream responses can never exhaust Worker memory.
 */
export async function fetchTextBounded(
  url: string,
  options: BoundedFetchOptions = {}
): Promise<{ status: number; text: string; contentType: string }> {
  const timeoutMs = options.timeoutMs ?? COLLECTOR_LIMITS.fetchTimeoutMs;
  const maxBytes = options.maxBytes ?? COLLECTOR_LIMITS.maxResponseBytes;

  const response = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: {
      "User-Agent": DEFAULT_USER_AGENT,
      Accept: "application/rss+xml, application/atom+xml, application/xml, application/json, text/html, text/plain;q=0.9, */*;q=0.5",
      ...options.headers,
    },
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    // Drain/cancel body to avoid leaking connection resources
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status} fetching ${url}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.body) {
    return { status: response.status, text: "", contentType };
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      const remaining = maxBytes - totalBytes;
      if (remaining <= 0) {
        await reader.cancel();
        break;
      }

      if (value.byteLength > remaining) {
        chunks.push(value.subarray(0, remaining));
        totalBytes += remaining;
        await reader.cancel();
        break;
      }

      chunks.push(value);
      totalBytes += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder("utf-8").decode(combined);
  return { status: response.status, text, contentType };
}

export async function fetchJsonBounded<T>(
  url: string,
  options: BoundedFetchOptions = {}
): Promise<T> {
  const { text } = await fetchTextBounded(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
  });
  return JSON.parse(text) as T;
}
