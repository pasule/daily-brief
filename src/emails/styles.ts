export const EMAIL_THEME = {
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceSubtle: "#F1F5F9",
  surfaceWarm: "#FFFBEB",
  surfaceMint: "#ECFDF5",
  surfaceSky: "#F0F9FF",
  surfaceIndigo: "#EEF2FF",
  border: "#E2E8F0",
  borderSubtle: "#F1F5F9",
  ink: "#0F172A",
  inkSecondary: "#334155",
  inkMuted: "#64748B",
  inkLight: "#94A3B8",
  brand: "#6366F1",
  brandDark: "#4338CA",
  emerald: "#10B981",
  emeraldDark: "#047857",
  sky: "#0EA5E9",
  skyDark: "#0369A1",
  amber: "#F59E0B",
  amberDark: "#B45309",
  darkBg: "#0F172A",
  darkSurface: "#1E293B",
  darkInk: "#F8FAFC",
  darkMuted: "#CBD5E1",
  fontFamily:
    "'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Segoe UI', Roboto, Arial, sans-serif",
  monoFamily:
    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
} as const;

export function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toLocaleString("en-US");
}
