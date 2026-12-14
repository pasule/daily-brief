import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import { ArrowRight, Calendar, History, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { DigestSummaryRow } from "@/types/digest";

export interface QuickArchiveDrawerProps {
  recent: DigestSummaryRow[];
  totalIssues: number;
  onNavigate: (path: string) => void;
}

export function QuickArchiveDrawer({
  recent,
  totalIssues,
  onNavigate,
}: QuickArchiveDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen} side="right">
      <DrawerTrigger className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-secondary cursor-pointer sm:text-sm">
        <History className="h-3.5 w-3.5 text-primary" />
        <span className="hidden xl:inline">快览归档</span>
        {totalIssues > 0 && (
          <span className="rounded-full bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary">
            {totalIssues}
          </span>
        )}
      </DrawerTrigger>

      <DrawerBackdrop />

      <DrawerContent className="flex h-full w-[min(420px,92vw)] max-w-[92vw] flex-col gap-0 border-l border-border bg-popover p-0 text-popover-foreground shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-border bg-secondary/35 px-6 py-5">
          <div>
            <DrawerTitle className="font-editorial text-lg font-bold text-foreground">
              往期简报快览抽屉
            </DrawerTitle>
            <DrawerDescription className="mt-1 text-xs text-muted-foreground">
              已归档 {totalIssues} 期 · 点击即刻切换阅读
            </DrawerDescription>
          </div>
          <DrawerClose
            aria-label="关闭抽屉"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-5 w-5" />
          </DrawerClose>
        </div>

        <ScrollArea className="flex-1 overflow-hidden">
          <ScrollAreaViewport
            role="region"
            aria-label="往期简报列表"
            className="h-full"
          >
            <ScrollAreaContent className="space-y-3 p-5">
              {recent.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  暂无历史归档记录
                </div>
              ) : (
                recent.map((item) => (
                  <button
                    key={item.digest_date}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate(`/digest/${item.digest_date}`);
                    }}
                    className="group w-full rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-foreground/25 hover:bg-secondary/45 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-primary">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.digest_date}
                      </span>
                      <Badge variant="indigo" className="font-mono">
                        {item.item_count} 条
                      </Badge>
                    </div>
                    <div className="font-editorial mt-2 text-[15px] font-bold leading-snug text-foreground group-hover:text-primary">
                      {item.headline}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {item.editor_lead}
                    </p>
                  </button>
                ))
              )}
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar orientation="vertical">
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollArea>

        <div className="border-t border-border bg-secondary/25 p-4">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onNavigate("/archive");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            <span>进入全文检索归档库</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
