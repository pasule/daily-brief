import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Check, RotateCcw, SlidersHorizontal, Type, X } from "lucide-react";
import {
  FONT_FAMILY_OPTIONS,
  FONT_SCALE_OPTIONS,
  type FontFamily,
  type FontScale,
  getFontFamilyOption,
  getFontScaleOption,
} from "@/lib/typography";
import { cn } from "@/lib/utils";
import { toast } from "./TechToaster";

export interface ReadingConsolePopoverProps {
  isDark: boolean;
  fontScale: FontScale;
  fontFamily: FontFamily;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
  onFontFamilyChange: (family: FontFamily) => void;
}

export function ReadingConsolePopover({
  isDark,
  fontScale,
  fontFamily,
  onToggleTheme,
  onFontScaleChange,
  onFontFamilyChange,
}: ReadingConsolePopoverProps) {
  const activeFont = getFontFamilyOption(fontFamily);
  const activeScale = getFontScaleOption(fontScale);
  const isCustomTypography =
    fontScale !== "large" || fontFamily !== "editorial";

  const handleResetTypography = () => {
    onFontScaleChange("large");
    onFontFamilyChange("editorial");
    toast("已恢复杂志默认排版", {
      description: "杂志经典字体 · 大号舒适 (17.5px)",
    });
  };

  return (
    <Popover>
      <PopoverTrigger
        aria-label="字体与阅读排版设置"
        className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary cursor-pointer sm:text-sm"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
        <span className="hidden md:inline">排版</span>
        <span className="hidden rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground lg:inline">
          {activeFont.shortLabel}
        </span>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="end"
        className="w-[min(390px,calc(100vw-1.5rem))] space-y-5 p-5"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <PopoverTitle className="font-editorial text-base font-bold text-foreground">
              阅读与版式控制台
            </PopoverTitle>
            <PopoverDescription className="mt-0.5 text-xs text-muted-foreground">
              自由切换 7 款精选字体、字号与纸张明暗
            </PopoverDescription>
          </div>
          <div className="flex items-center gap-1">
            {isCustomTypography && (
              <button
                type="button"
                onClick={handleResetTypography}
                title="恢复默认排版"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                重置
              </button>
            )}
            <PopoverClose
              aria-label="关闭设置"
              className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </PopoverClose>
          </div>
        </div>

        {/* Font Size Segmented Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5 text-primary" />
              全局阅读字号
            </span>
            <span className="font-mono text-primary">
              {activeScale.label} · {activeScale.pxLabel}
            </span>
          </div>
          <SegmentedControl
            aria-label="字体大小"
            value={fontScale}
            onValueChange={(val) => {
              if (val === "normal" || val === "large" || val === "xlarge") {
                onFontScaleChange(val);
                const opt = getFontScaleOption(val);
                toast(`字号已切换为 ${opt.label} (${opt.pxLabel})`, {
                  description: opt.description,
                });
              }
            }}
            className="w-full justify-between"
          >
            <SegmentedControlIndicator followHover />
            {FONT_SCALE_OPTIONS.map((opt) => (
              <SegmentedControlItem
                key={opt.value}
                value={opt.value}
                className="flex-1"
              >
                {opt.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>

        {/* 7 Rich Font Family Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span>版式字体选择</span>
            <span className="font-mono text-[11px] text-primary">
              当前：{activeFont.label}
            </span>
          </div>

          <ScrollArea className="max-h-[248px]">
            <ScrollAreaViewport
              role="region"
              aria-label="字体预设列表"
              className="max-h-[248px] pr-1"
            >
              <ScrollAreaContent className="grid grid-cols-1 gap-1.5">
                {FONT_FAMILY_OPTIONS.map((opt) => {
                  const selected = fontFamily === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onFontFamilyChange(opt.value);
                        toast(`字体已切换为「${opt.label}」`, {
                          description: opt.description,
                        });
                      }}
                      className={cn(
                        "group flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer",
                        selected
                          ? "border-primary/60 bg-accent/70 shadow-2xs"
                          : "border-border bg-card hover:border-foreground/25 hover:bg-secondary/50"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span
                            className="text-[15px] font-bold text-foreground"
                            style={{ fontFamily: opt.previewFontFamily }}
                          >
                            {opt.label}
                          </span>
                          <span
                            className="truncate text-xs text-muted-foreground"
                            style={{ fontFamily: opt.previewFontFamily }}
                          >
                            {opt.sample}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          {opt.description}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-transparent group-hover:border-foreground/30"
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })}
              </ScrollAreaContent>
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>
        </div>

        {/* Warm Paper Light / Charcoal Dark Switch */}
        <label className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/45 px-3.5 py-2.5 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-foreground">
              夜间暗纸主题
            </div>
            <div className="text-xs text-muted-foreground">
              {isDark ? "当前：温润炭墨深色" : "当前：典藏暖纸浅色"}
            </div>
          </div>
          <Switch checked={isDark} onCheckedChange={() => onToggleTheme()}>
            <SwitchThumb />
          </Switch>
        </label>
      </PopoverContent>
    </Popover>
  );
}
