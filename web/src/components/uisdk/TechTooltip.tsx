import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import type { ReactNode } from "react";

export interface TechTooltipProps {
  label: string;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}

export function TechTooltip({ label, children, side = "bottom" }: TechTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex">{children}</span>} />
      <TooltipContent side={side}>
        <TooltipArrow />
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
