export type FontScale = "normal" | "large" | "xlarge";

export type FontFamily =
  | "editorial"
  | "songti"
  | "wenkai"
  | "xiaowei"
  | "sans"
  | "mono"
  | "system";

export interface FontScaleOption {
  value: FontScale;
  label: string;
  pxLabel: string;
  description: string;
}

export interface FontFamilyOption {
  value: FontFamily;
  label: string;
  shortLabel: string;
  sample: string;
  description: string;
  previewFontFamily: string;
  keywords: string[];
}

export const FONT_SCALE_OPTIONS: FontScaleOption[] = [
  { value: "normal", label: "标准", pxLabel: "16px", description: "紧凑刊物密度" },
  { value: "large", label: "大号", pxLabel: "17.5px", description: "舒适阅读（默认）" },
  { value: "xlarge", label: "超大", pxLabel: "19px", description: "护眼大字版" },
];

export const FONT_FAMILY_OPTIONS: FontFamilyOption[] = [
  {
    value: "editorial",
    label: "杂志经典",
    shortLabel: "杂志双拼",
    sample: "报刊衬线 · Editorial",
    description: "衬线标题 + 现代无衬线正文（默认）",
    previewFontFamily:
      '"Newsreader", "Noto Serif SC", "Songti SC", Georgia, serif',
    keywords: ["杂志", "衬线", "editorial", "默认", "报刊", "serif"],
  },
  {
    value: "songti",
    label: "书卷宋体",
    shortLabel: "全宋体",
    sample: "典雅书刊 · Songti",
    description: "标题与正文通篇思源宋体",
    previewFontFamily:
      '"Noto Serif SC", "Newsreader", "Songti SC", "SimSun", Georgia, serif',
    keywords: ["宋体", "思源宋体", "书卷", "songti", "book"],
  },
  {
    value: "wenkai",
    label: "霞鹜文楷",
    shortLabel: "文楷",
    sample: "温润纸书 · WenKai",
    description: "清雅手写感中文阅读楷体",
    previewFontFamily:
      '"LXGW WenKai TC", "Lora", "Kaiti SC", "STKaiti", "KaiTi", serif',
    keywords: ["楷体", "文楷", "霞鹜", "wenkai", "kaiti", "手写"],
  },
  {
    value: "xiaowei",
    label: "小薇雅韵",
    shortLabel: "小薇体",
    sample: "复古刊头 · XiaoWei",
    description: "民国报刊感标题 + 温润宋体正文",
    previewFontFamily:
      '"ZCOOL XiaoWei", "Newsreader", "Noto Serif SC", serif',
    keywords: ["小薇", "站酷", "复古", "雅韵", "xiaowei"],
  },
  {
    value: "sans",
    label: "现代黑体",
    shortLabel: "无衬线",
    sample: "清爽现代 · Sans",
    description: "Plus Jakarta + 思源黑体",
    previewFontFamily:
      '"Plus Jakarta Sans", "Inter", "Noto Sans SC", "PingFang SC", sans-serif',
    keywords: ["黑体", "无衬线", "现代", "sans", "inter"],
  },
  {
    value: "mono",
    label: "极客等宽",
    shortLabel: "等宽体",
    sample: "开发者笔记 · Mono",
    description: "JetBrains Mono + 文楷等宽",
    previewFontFamily:
      '"JetBrains Mono", "LXGW WenKai Mono TC", ui-monospace, monospace',
    keywords: ["等宽", "代码", "极客", "mono", "jetbrains"],
  },
  {
    value: "system",
    label: "系统原生",
    shortLabel: "系统默认",
    sample: "本机锐利 · Native",
    description: "苹方 / 微软雅黑原生渲染",
    previewFontFamily:
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif',
    keywords: ["系统", "原生", "苹方", "雅黑", "system", "native"],
  },
];

export const FONT_SCALE_STORAGE_KEY = "daily-brief-font-scale";
export const FONT_FAMILY_STORAGE_KEY = "daily-brief-font-family";
export const THEME_STORAGE_KEY = "daily-brief-editorial-theme";

export function isValidFontScale(value: string | null): value is FontScale {
  return value === "normal" || value === "large" || value === "xlarge";
}

export function isValidFontFamily(value: string | null): value is FontFamily {
  return FONT_FAMILY_OPTIONS.some((opt) => opt.value === value);
}

export function getFontFamilyOption(family: FontFamily): FontFamilyOption {
  return (
    FONT_FAMILY_OPTIONS.find((opt) => opt.value === family) ??
    FONT_FAMILY_OPTIONS[0]!
  );
}

export function getFontScaleOption(scale: FontScale): FontScaleOption {
  return (
    FONT_SCALE_OPTIONS.find((opt) => opt.value === scale) ??
    FONT_SCALE_OPTIONS[1]!
  );
}
