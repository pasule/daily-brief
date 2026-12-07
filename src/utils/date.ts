const WEEKDAYS_ZH = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

/**
 * Computes YYYY-MM-DD in the configured timezone offset (defaults to UTC+8 Beijing Time).
 */
export function getDigestDate(offsetHours = 8, now = new Date()): string {
  const shifted = new Date(now.getTime() + offsetHours * 3_600_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats YYYY-MM-DD into a human-friendly Chinese editorial date string.
 * Example: "2026年12月7日 星期一"
 */
export function formatDisplayDateZh(digestDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(digestDate);
  if (!match) return digestDate;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const weekday = WEEKDAYS_ZH[utcDate.getUTCDay()] ?? "";
  return `${year}年${month}月${day}日 ${weekday}`.trim();
}

export function daysAgoIso(days: number, now = new Date()): string {
  const past = new Date(now.getTime() - days * 86_400_000);
  return past.toISOString().slice(0, 10);
}

export function isWithinMaxAge(
  publishedAt: string | undefined,
  maxAgeHours: number,
  now = new Date()
): boolean {
  if (!publishedAt) return true;
  const ts = Date.parse(publishedAt);
  if (Number.isNaN(ts)) return true;
  const ageMs = now.getTime() - ts;
  // Allow slight future clock skew (up to 6 hours)
  return ageMs <= maxAgeHours * 3_600_000 && ageMs >= -6 * 3_600_000;
}
