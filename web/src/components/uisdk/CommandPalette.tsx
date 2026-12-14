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
  BarChart3,
  BookOpen,
  Calendar,
  Cpu,
  GitBranch,
  Globe,
  Moon,
  Newspaper,
  Search,
  Sparkles,
  Sun,
  Type,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import type { DigestSummaryRow } from "@/types/digest";
import { toast } from "./TechToaster";

export type FontScale = "normal" | "large" | "xlarge";

export interface CommandPaletteProps {
  isDark: boolean;
  fontScale: FontScale;
  recentDigests: DigestSummaryRow[];
  onNavigate: (path: string) => void;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
}

export function CommandPalette({
  isDark,
  fontScale,
  recentDigests,
  onNavigate,
  onToggleTheme,
  onFontScaleChange,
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
    if (value === "font-normal") {
      onFontScaleChange("normal");
      toast("字号已切换为标准 (16px)");
      return;
    }
    if (value === "font-large") {
      onFontScaleChange("large");
      toast("字号已切换为大号舒适 (17.5px)");
      return;
    }
    if (value === "font-xlarge") {
      onFontScaleChange("xlarge");
      toast("字号已切换为超大阅读 (19px)");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        shortcut="mod+k"
        className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-border bg-secondary/75 px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground cursor-pointer"
      >
        <Search className="h-4 w-4 text-primary" />
        <span className="hidden sm:inline">快捷指令 / 检索</span>
        <DialogShortcut className="ml-1 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground/80" />
      </DialogTrigger>

      <DialogBackdrop />

      <DialogContent className="w-[min(620px,calc(100vw-2rem))] gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">全局命令面板</DialogTitle>
        <Command onAction={runAction}>
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3.5">
            <Search className="h-5 w-5 shrink-0 text-primary" />
            <CommandInput
              aria-label="搜索页面、专栏、历史简报或设置"
              placeholder="输入关键词跳转专栏、期次或切换主题/字号…"
              className="w-full border-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
            未找到匹配指令，试试输入「GitHub」、「AI」、「归档」或「字号」
          </CommandEmpty>

          <ScrollArea className="max-h-[420px]">
            <ScrollAreaViewport role="region" aria-label="指令列表" className="max-h-[420px]">
              <ScrollAreaContent className="p-2">
                <CommandList className="space-y-1">
                  <CommandGroup>
                    <CommandGroupLabel>页面导航</CommandGroupLabel>
                    <CommandItem value="nav-home" keywords={["首页", "最新", "home"]}>
                      <CommandItemIcon>
                        <Newspaper className="h-4 w-4 text-sky-400" />
                      </CommandItemIcon>
                      <CommandItemText>今日头版 · 最新一期简报</CommandItemText>
                    </CommandItem>
                    <CommandItem value="nav-archive" keywords={["历史", "搜索", "archive"]}>
                      <CommandItemIcon>
                        <BookOpen className="h-4 w-4 text-indigo-400" />
                      </CommandItemIcon>
                      <CommandItemText>历史归档 · 全文检索</CommandItemText>
                    </CommandItem>
                    <CommandItem value="nav-insights" keywords={["数据", "趋势", "图表", "insights"]}>
                      <CommandItemIcon>
                        <BarChart3 className="h-4 w-4 text-emerald-400" />
                      </CommandItemIcon>
                      <CommandItemText>数据洞察 · 跨期趋势看板</CommandItemText>
                    </CommandItem>
                  </CommandGroup>

                  <CommandSeparator className="my-1.5 h-px bg-border" />

                  <CommandGroup>
                    <CommandGroupLabel>直达本期专栏</CommandGroupLabel>
                    <CommandItem value="sec-github" keywords={["开源", "stars", "repo"]}>
                      <CommandItemIcon>
                        <GitBranch className="h-4 w-4 text-indigo-400" />
                      </CommandItemIcon>
                      <CommandItemText>02 / GitHub 热门开源项目</CommandItemText>
                    </CommandItem>
                    <CommandItem value="sec-ai" keywords={["大模型", "论文", "llm", "gpt"]}>
                      <CommandItemIcon>
                        <Cpu className="h-4 w-4 text-emerald-400" />
                      </CommandItemIcon>
                      <CommandItemText>03 / AI 前沿动态与论文</CommandItemText>
                    </CommandItem>
                    <CommandItem value="sec-tech" keywords={["工程", "云原生", "前端", "后端"]}>
                      <CommandItemIcon>
                        <Wrench className="h-4 w-4 text-sky-400" />
                      </CommandItemIcon>
                      <CommandItemText>04 / 技术资讯与工程生态</CommandItemText>
                    </CommandItem>
                    <CommandItem value="sec-news" keywords={["国际", "宏观", "政策", "时事"]}>
                      <CommandItemIcon>
                        <Globe className="h-4 w-4 text-amber-400" />
                      </CommandItemIcon>
                      <CommandItemText>05 / 全球时事与科技政策</CommandItemText>
                    </CommandItem>
                    <CommandItem value="sec-deep-dive" keywords={["深度", "时间线", "解读"]}>
                      <CommandItemIcon>
                        <Sparkles className="h-4 w-4 text-cyan-400" />
                      </CommandItemIcon>
                      <CommandItemText>06 / 今日深度解读</CommandItemText>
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
                    <CommandGroupLabel>显示与阅读偏好</CommandGroupLabel>
                    <CommandItem value="toggle-theme" keywords={["深色", "浅色", "dark", "light", "主题"]}>
                      <CommandItemIcon>
                        {isDark ? (
                          <Sun className="h-4 w-4 text-amber-400" />
                        ) : (
                          <Moon className="h-4 w-4 text-indigo-400" />
                        )}
                      </CommandItemIcon>
                      <CommandItemText>
                        切换至 {isDark ? "明亮科技主题" : "深空科技主题"}
                      </CommandItemText>
                    </CommandItem>
                    <CommandItem value="font-normal" keywords={["字号", "字体", "标准"]}>
                      <CommandItemIcon>
                        <Type className="h-4 w-4 text-muted-foreground" />
                      </CommandItemIcon>
                      <CommandItemText>
                        字体大小：标准 (16px){fontScale === "normal" ? " · 当前" : ""}
                      </CommandItemText>
                    </CommandItem>
                    <CommandItem value="font-large" keywords={["字号", "字体", "大号"]}>
                      <CommandItemIcon>
                        <Type className="h-4 w-4 text-primary" />
                      </CommandItemIcon>
                      <CommandItemText>
                        字体大小：大号舒适 (17.5px){fontScale === "large" ? " · 当前" : ""}
                      </CommandItemText>
                    </CommandItem>
                    <CommandItem value="font-xlarge" keywords={["字号", "字体", "超大"]}>
                      <CommandItemIcon>
                        <Type className="h-4 w-4 text-emerald-400" />
                      </CommandItemIcon>
                      <CommandItemText>
                        字体大小：超大阅读 (19px){fontScale === "xlarge" ? " · 当前" : ""}
                      </CommandItemText>
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </ScrollAreaContent>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>

          <div className="flex items-center justify-between border-t border-border bg-secondary/50 px-4 py-2 text-xs text-muted-foreground">
            <span>↑↓ 选择 · Enter 确认 · Esc 关闭</span>
            <span className="font-mono text-[11px] text-primary">Powered by @ui-sdk/react</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
