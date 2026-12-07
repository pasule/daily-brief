import { XMLParser } from "fast-xml-parser";
import { COLLECTOR_LIMITS, type RssFeedConfig } from "../config/sources";
import type { RawItem } from "../types";
import { sha256Hex } from "../utils/crypto";
import { isWithinMaxAge } from "../utils/date";
import { fetchTextBounded } from "../utils/http";
import { canonicalizeUrl, stripHtml, truncate } from "../utils/text";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  parseTagValue: false,
  processEntities: true,
});

function extractRecordArray(value: unknown): Array<Record<string, unknown>> {
  if (value === undefined || value === null) return [];
  const list = Array.isArray(value) ? value : [value];
  return list.filter(
    (entry): entry is Record<string, unknown> =>
      typeof entry === "object" && entry !== null
  );
}

function extractTextField(field: unknown): string {
  if (typeof field === "string") return field;
  if (typeof field === "number") return String(field);
  if (field && typeof field === "object") {
    const obj = field as Record<string, unknown>;
    if (typeof obj["#text"] === "string") return obj["#text"];
    if (typeof obj["__cdata"] === "string") return obj["__cdata"];
  }
  return "";
}

function extractLink(linkField: unknown): string {
  if (typeof linkField === "string") return linkField.trim();
  if (Array.isArray(linkField)) {
    const alternate = linkField.find(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        ((entry as Record<string, unknown>)["@_rel"] === "alternate" ||
          !(entry as Record<string, unknown>)["@_rel"])
    );
    const chosen = alternate ?? linkField[0];
    return extractLink(chosen);
  }
  if (linkField && typeof linkField === "object") {
    const obj = linkField as Record<string, unknown>;
    if (typeof obj["@_href"] === "string") return obj["@_href"].trim();
    if (typeof obj["#text"] === "string") return obj["#text"].trim();
  }
  return "";
}

function parseDateIso(raw: string): string | undefined {
  if (!raw) return undefined;
  const ts = Date.parse(raw);
  if (Number.isNaN(ts)) return undefined;
  return new Date(ts).toISOString();
}

export async function parseRssXml(
  xml: string,
  feed: RssFeedConfig,
  now = new Date()
): Promise<RawItem[]> {
  const parsed = xmlParser.parse(xml) as Record<string, unknown>;
  const entries: Array<Record<string, unknown>> = [];

  // RSS 2.0
  const rss = parsed["rss"] as Record<string, unknown> | undefined;
  const channel = rss?.["channel"] as Record<string, unknown> | undefined;
  if (channel?.["item"]) {
    entries.push(...extractRecordArray(channel["item"]));
  }

  // Atom
  const atomFeed = parsed["feed"] as Record<string, unknown> | undefined;
  if (atomFeed?.["entry"]) {
    entries.push(...extractRecordArray(atomFeed["entry"]));
  }

  // RDF / RSS 1.0
  const rdf = parsed["rdf:RDF"] as Record<string, unknown> | undefined;
  if (rdf?.["item"]) {
    entries.push(...extractRecordArray(rdf["item"]));
  }

  const items: RawItem[] = [];
  for (const entry of entries) {
    if (items.length >= feed.maxItems) break;

    const rawTitle = stripHtml(extractTextField(entry["title"]));
    const rawUrl = extractLink(entry["link"]) || extractTextField(entry["guid"]);
    if (!rawTitle || !rawUrl || !rawUrl.startsWith("http")) continue;

    const publishedAt = parseDateIso(
      extractTextField(
        entry["pubDate"] ??
          entry["published"] ??
          entry["updated"] ??
          entry["dc:date"]
      )
    );
    if (!isWithinMaxAge(publishedAt, COLLECTOR_LIMITS.maxItemAgeHours, now)) {
      continue;
    }

    const rawSummary = stripHtml(
      extractTextField(
        entry["description"] ??
          entry["summary"] ??
          entry["content:encoded"] ??
          entry["content"]
      )
    );

    const canonicalUrl = canonicalizeUrl(rawUrl);
    const urlHash = await sha256Hex(canonicalUrl);

    items.push({
      id: "",
      category: feed.category,
      title: truncate(rawTitle, 200),
      url: rawUrl,
      canonicalUrl,
      urlHash,
      source: feed.name,
      summary: truncate(rawSummary || rawTitle, 420),
      publishedAt,
      score: Math.round((feed.weight ?? 1) * 50),
    });
  }

  return items;
}

export async function collectRssFeed(feed: RssFeedConfig): Promise<RawItem[]> {
  const { text } = await fetchTextBounded(feed.url);
  return parseRssXml(text, feed);
}
