export const EMAIL_THEME = {
  bg: "#FBF9F5",
  surface: "#FFFFFF",
  surfaceSubtle: "#F3EFE6",
  surfaceWarm: "#FAF2E8",
  surfaceMint: "#EEF6F2",
  surfaceSky: "#EFF5F8",
  surfaceIndigo: "#EFF2F7",
  border: "#E5DFD3",
  borderSubtle: "#EFECE4",
  ink: "#171614",
  inkSecondary: "#3A3732",
  inkMuted: "#666159",
  inkLight: "#8F897F",
  brand: "#2B4C7E",
  brandDark: "#203A61",
  emerald: "#1F6F54",
  emeraldDark: "#17543F",
  sky: "#246685",
  skyDark: "#1B4E66",
  amber: "#A6622B",
  amberDark: "#854D20",
  darkBg: "#171614",
  darkSurface: "#23211D",
  darkInk: "#F2EFE9",
  darkMuted: "#B8B1A6",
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
