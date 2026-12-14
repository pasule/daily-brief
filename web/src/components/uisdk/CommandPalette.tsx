import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
  CommandSeparator,
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import {
  ALargeSmall,
  BarChart3,
  BookOpen,
  Calendar,
  Cpu,
  GitBranch,
  Globe,
  GraduationCap,
  Moon,
  Newspaper,
  Search,
  Sparkles,
  Sun,
  Type,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import {
  FONT_FAMILY_OPTIONS,
  FONT_SCALE_OPTIONS,
  type FontFamily,
  type FontScale,
  getFontFamilyOption,
  getFontScaleOption,
  isValidFontFamily,
  isValidFontScale,
} from "@/lib/typography";
import type { DigestSummaryRow } from "@/types/digest";
import { toast } from "./TechToaster";

export type { FontFamily, FontScale };

export interface CommandPaletteProps {
  isDark: boolean;
  fontScale: FontScale;
  fontFamily: FontFamily;
  recentDigests: DigestSummaryRow[];
  onNavigate: (path: string) => void;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
  onFontFamilyChange: (family: FontFamily) => void;
}

export function CommandPalette({
  isDark,
  fontScale,
  fontFamily,
  recentDigests,
  onNavigate,
  onToggleTheme,
  onFontScaleChange,
  onFontFamilyChange,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(false);

  const runAction = (value: string) => {
    setOpen(false);

    if (value === "nav-home") {
      onNavigate("/");
      return;
    }
    if (value === "nav-archive") {
      onNavigate("/archive");
      return;
    }
    if (value === "nav-insights") {
      onNavigate("/insights");
      return;
    }
    if (value === "nav-study") {
      onNavigate("/study");
      return;
    }
    if (value.startsWith("sec-")) {
      const target = document.getElementById(value);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        onNavigate("/");
        window.setTimeout(() => {
          document.getElementById(value)?.scrollIntoView({ behavior: "smooth" });
        }, 280);
      }
      return;
    }
    if (value.startsWith("digest:")) {
      const date = value.slice(7);
      onNavigate(`/digest/${date}`);
      return;
    }
    if (value === "toggle-theme") {
      onToggleTheme();
      return;
    }
    if (value.startsWith("scale:")) {
      const next = value.slice(6);
      if (isValidFontScale(next)) {
        onFontScaleChange(next);
        const opt = getFontScaleOption(next);
        toast(`字号已切换为 ${opt.label} (${opt.pxLabel})`);
      }
      return;
    }
    if (value.startsWith("font:")) {
      const next = value.slice(5);
      if (isValidFontFamily(next)) {
        onFontFamilyChange(next);
        const opt = getFontFamilyOption(next);
        toast(`字体已切换为「${opt.label}」`, { description: opt.description });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        shortcut="mod+k"
        className="inline-flex h-8.5 items-center gap-2 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer sm:text-sm"
      >
        <Search className="h-3.5 w-3.5 text-primary" />
        <span className="hidden sm:inline">快捷指令 / 检索</span>
        <DialogShortcut className="ml-0.5 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground/80" />
      </DialogTrigger>

      <DialogBackdrop />

      <DialogContent className="w-[min(620px,calc(100vw-2rem))] gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">全局命令面板</DialogTitle>
        <Command onAction={runAction}>
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3.5">
            <Search className="h-5 w-5 shrink-0 text-primary" />
            <CommandInput
              aria-label="搜索页面、专栏、历史简报、字体或字号"
              placeholder="输入关键词跳转专栏、刊次，或搜索「文楷 / 宋体 / 字号 / 暗色」…"
              className="w-full border-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
            未找到匹配指令，试试输入「GitHub」、「AI」、「文楷」、「宋体」或「字号」
          </CommandEmpty>

          <ScrollArea className="max-h-[440px]">
            <ScrollAreaViewport
              role="region"
              aria-label="指令列表"
              className="max-h-[440px]"
            >
              <ScrollAreaContent className="p-2">
                <CommandList className="space-y-1">
                  <CommandGroup>
                    <CommandGroupLabel>页面导航</CommandGroupLabel>
                    <CommandItem
                      value="nav-home"
                      keywords={["首页", "最新", "头版", "home"]}
                    >
                      <CommandItemIcon>
                        <Newspaper className="h-4 w-4 text-primary" />
                      </CommandItemIcon>
                      <CommandItemText>今日头版 · 最新一期简报</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="nav-study"
                      keywords={[
                        "力扣",
                        "leetcode",
                        "hot100",
                        "刷题",
                        "八股",
                        "java",
                        "spring",
                        "redis",
                        "mysql",
                        "索引",
                        "mq",
                        "docker",
                        "jenkins",
                        "计网",
                        "操作系统",
                      ]}
                    >
                      <CommandItemIcon>
                        <GraduationCap className="h-4 w-4 text-primary" />
                      </CommandItemIcon>
                      <CommandItemText>
                        刷题八股 · 力扣 Hot 100 &amp; Java 10 大专题库
                      </CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="nav-archive"
                      keywords={["历史", "搜索", "archive"]}
                    >
                      <CommandItemIcon>
                        <BookOpen className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
                      </CommandItemIcon>
                      <CommandItemText>往期归档 · 全文检索</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="nav-insights"
                      keywords={["数据", "趋势", "图表", "insights"]}
                    >
                      <CommandItemIcon>
                        <BarChart3 className="h-4 w-4 text-[#1F6F54] dark:text-[#4CB38D]" />
                      </CommandItemIcon>
                      <CommandItemText>数据洞察 · 跨期趋势看板</CommandItemText>
                    </CommandItem>
                  </CommandGroup>

                  <CommandSeparator className="my-1.5 h-px bg-border" />

                  <CommandGroup>
                    <CommandGroupLabel>直达本期专栏</CommandGroupLabel>
                    <CommandItem
                      value="sec-github"
                      keywords={["开源", "stars", "repo"]}
                    >
                      <CommandItemIcon>
                        <GitBranch className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
                      </CommandItemIcon>
                      <CommandItemText>02 / GitHub 热门开源项目</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="sec-ai"
                      keywords={["大模型", "论文", "llm", "gpt"]}
                    >
                      <CommandItemIcon>
                        <Cpu className="h-4 w-4 text-[#1F6F54] dark:text-[#4CB38D]" />
                      </CommandItemIcon>
                      <CommandItemText>03 / AI 前沿动态与论文</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="sec-tech"
                      keywords={["工程", "云原生", "前端", "后端"]}
                    >
                      <CommandItemIcon>
                        <Wrench className="h-4 w-4 text-[#246685] dark:text-[#5AA5C7]" />
                      </CommandItemIcon>
                      <CommandItemText>04 / 技术资讯与工程生态</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="sec-news"
                      keywords={["国际", "宏观", "政策", "时事"]}
                    >
                      <CommandItemIcon>
                        <Globe className="h-4 w-4 text-[#A6622B] dark:text-[#D99757]" />
                      </CommandItemIcon>
                      <CommandItemText>05 / 全球时事与科技政策</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="sec-deep-dive"
                      keywords={["深度", "时间线", "解读"]}
                    >
                      <CommandItemIcon>
                        <Sparkles className="h-4 w-4 text-primary" />
                      </CommandItemIcon>
                      <CommandItemText>06 / 今日深度解读</CommandItemText>
                    </CommandItem>
                    <CommandItem
                      value="sec-study"
                      keywords={[
                        "力扣",
                        "hot100",
                        "算法",
                        "java",
                        "spring",
                        "redis",
                        "mysql",
                        "mq",
                        "docker",
                        "jenkins",
                        "八股",
                      ]}
                    >
                      <CommandItemIcon>
                        <GraduationCap className="h-4 w-4 text-[#2B4C7E] dark:text-[#6F94CC]" />
                      </CommandItemIcon>
                      <CommandItemText>
                        07 / 今日力扣 2 题与 Java 核心知识
                      </CommandItemText>
                    </CommandItem>
                  </CommandGroup>

                  {recentDigests.length > 0 && (
                    <>
                      <CommandSeparator className="my-1.5 h-px bg-border" />
                      <CommandGroup>
                        <CommandGroupLabel>近期刊次直达</CommandGroupLabel>
                        {recentDigests.slice(0, 6).map((d) => (
                          <CommandItem
                            key={d.digest_date}
                            value={`digest:${d.digest_date}`}
                            keywords={[d.digest_date, d.headline]}
                          >
                            <CommandItemIcon>
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                            </CommandItemIcon>
                            <span className="font-mono text-xs text-primary">
                              {d.digest_date}
                            </span>
                            <CommandItemText className="truncate">
                              {d.headline}
                            </CommandItemText>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </>
                  )}

                  <CommandSeparator className="my-1.5 h-px bg-border" />

                  <CommandGroup>
                    <CommandGroupLabel>切换版式字体 (7 款)</CommandGroupLabel>
                    {FONT_FAMILY_OPTIONS.map((opt) => (
                      <CommandItem
                        key={opt.value}
                        value={`font:${opt.value}`}
                        keywords={["字体", "font", opt.label, ...opt.keywords]}
                      >
                        <CommandItemIcon>
                          <Type className="h-4 w-4 text-primary" />
                        </CommandItemIcon>
                        <CommandItemText>
                          <span style={{ fontFamily: opt.previewFontFamily }}>
                            字体：{opt.label}（{opt.sample}）
                          </span>
                          {fontFamily === opt.value ? " · 当前" : ""}
                        </CommandItemText>
                      </CommandItem>
                    ))}
                  </CommandGroup>

                  <CommandSeparator className="my-1.5 h-px bg-border" />

                  <CommandGroup>
                    <CommandGroupLabel>字号与明暗阅读偏好</CommandGroupLabel>
                    <CommandItem
                      value="toggle-theme"
                      keywords={["深色", "浅色", "夜间", "暗纸", "dark", "light", "主题"]}
                    >
                      <CommandItemIcon>
                        {isDark ? (
                          <Sun className="h-4 w-4 text-[#A6622B] dark:text-[#D99757]" />
                        ) : (
                          <Moon className="h-4 w-4 text-[#2B4C7E]" />
                        )}
                      </CommandItemIcon>
                      <CommandItemText>
                        切换至 {isDark ? "典藏暖纸浅色模式" : "夜间暗纸深色模式"}
                      </CommandItemText>
                    </CommandItem>
                    {FONT_SCALE_OPTIONS.map((opt) => (
                      <CommandItem
                        key={opt.value}
                        value={`scale:${opt.value}`}
                        keywords={["字号", "字体大小", opt.label, opt.pxLabel]}
                      >
                        <CommandItemIcon>
                          <ALargeSmall className="h-4 w-4 text-muted-foreground" />
                        </CommandItemIcon>
                        <CommandItemText>
                          字号：{opt.label} ({opt.pxLabel})
                          {fontScale === opt.value ? " · 当前" : ""}
                        </CommandItemText>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </ScrollAreaContent>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>

          <div className="flex items-center justify-between border-t border-border bg-secondary/45 px-4 py-2 text-xs text-muted-foreground">
            <span>↑↓ 选择 · Enter 确认 · Esc 关闭</span>
            <span className="font-mono text-[11px] text-primary">
              UI SDK Command Palette
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
