import { type VariantProps, cva } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border/80 bg-secondary text-secondary-foreground",
        outline: "border-border text-muted-foreground bg-transparent",
        indigo:
          "border-[#2B4C7E]/25 bg-[#2B4C7E]/8 text-[#233E68] dark:border-[#6F94CC]/30 dark:bg-[#6F94CC]/14 dark:text-[#A9C2E8]",
        emerald:
          "border-[#1F6F54]/25 bg-[#1F6F54]/8 text-[#185842] dark:border-[#4CB38D]/30 dark:bg-[#4CB38D]/14 dark:text-[#8CD9BC]",
        sky: "border-[#246685]/25 bg-[#246685]/8 text-[#1D526B] dark:border-[#5AA5C7]/30 dark:bg-[#5AA5C7]/14 dark:text-[#96CBE3]",
        amber:
          "border-[#A6622B]/25 bg-[#A6622B]/8 text-[#8A4F20] dark:border-[#D99757]/30 dark:bg-[#D99757]/14 dark:text-[#ECC091]",
        crimson:
          "border-[#A63D2F]/25 bg-[#A63D2F]/8 text-[#8F3023] dark:border-[#DD7767]/30 dark:bg-[#DD7767]/14 dark:text-[#F2ADA2]",
        slate:
          "border-border bg-secondary/80 text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
