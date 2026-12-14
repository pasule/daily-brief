import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ShinyTextProps {
  children: ReactNode;
  speed?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * React Bits ShinyText — restrained metallic sheen for masthead edition kickers.
 */
export function ShinyText({
  children,
  speed = 4.5,
  disabled = false,
  className,
}: ShinyTextProps) {
  return (
    <span
      className={cn(
        "inline-block",
        !disabled && "rb-shiny-text",
        className
      )}
      style={
        disabled
          ? undefined
          : {
              animationDuration: `${speed}s`,
            }
      }
    >
      {children}
    </span>
  );
}
