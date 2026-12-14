import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from "@ui-sdk/react/toast";
import { Sparkles, X } from "lucide-react";

export { toast };

export function TechToaster() {
  return (
    <ToastRegion aria-label="系统通知">
      {() => (
        <Toast className="border-border bg-popover/96 backdrop-blur-md">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="space-y-0.5">
              <ToastTitle className="text-sm font-bold text-foreground" />
              <ToastDescription className="text-xs text-muted-foreground" />
            </div>
          </div>
          <ToastClose
            aria-label="关闭通知"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </ToastClose>
        </Toast>
      )}
    </ToastRegion>
  );
}
