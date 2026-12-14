import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { SlidersHorizontal, X } from "lucide-react";
import type { FontScale } from "./CommandPalette";
import { toast } from "./TechToaster";

export interface ReadingConsolePopoverProps {
  isDark: boolean;
  fontScale: FontScale;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
}

export function ReadingConsolePopover({
  isDark,
  fontScale,
  onToggleTheme,
  onFontScaleChange,
}: ReadingConsolePopoverProps) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="阅读显示设置"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-secondary/75 px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary cursor-pointer"
      >
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <span className="hidden lg:inline">显示</span>
      </PopoverTrigger>

      <PopoverContent side="bottom" align="end" className="w-80 space-y-5 p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <PopoverTitle className="font-display text-base font-bold text-foreground">
              阅读显示控制台
            </PopoverTitle>
            <PopoverDescription className="mt-0.5 text-xs text-muted-foreground">
              实时调节全局字号与深浅科技配色
            </PopoverDescription>
          </div>
          <PopoverClose
            aria-label="关闭设置"
            className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </PopoverClose>
        </div>

        {/* Font Size Segmented Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span>全局阅读字号</span>
            <span className="font-mono text-primary">
              {fontScale === "normal"
                ? "16px"
                : fontScale === "large"
                  ? "17.5px"
                  : "19px"}
            </span>
          </div>
          <SegmentedControl
            aria-label="字体大小"
            value={fontScale}
            onValueChange={(val) => {
              if (val === "normal" || val === "large" || val === "xlarge") {
                onFontScaleChange(val);
                toast("阅读字号已更新", {
                  description:
                    val === "normal"
                      ? "标准模式 (16px)"
                      : val === "large"
                        ? "大号舒适模式 (17.5px)"
                        : "超大阅读模式 (19px)",
                });
              }
            }}
            className="w-full justify-between"
          >
            <SegmentedControlIndicator followHover />
            <SegmentedControlItem value="normal" className="flex-1">
              标准
            </SegmentedControlItem>
            <SegmentedControlItem value="large" className="flex-1">
              大号
            </SegmentedControlItem>
            <SegmentedControlItem value="xlarge" className="flex-1">
              超大
            </SegmentedControlItem>
          </SegmentedControl>
        </div>

        {/* Dark / Light Tech Switch */}
        <label className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/45 px-3.5 py-3 cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-foreground">深空暗色主题</div>
            <div className="text-xs text-muted-foreground">
              {isDark ? "当前：深空科技暗色" : "当前：极简明亮科技"}
            </div>
          </div>
          <Switch
            checked={isDark}
            onCheckedChange={() => onToggleTheme()}
          >
            <SwitchThumb />
          </Switch>
        </label>
      </PopoverContent>
    </Popover>
  );
}
