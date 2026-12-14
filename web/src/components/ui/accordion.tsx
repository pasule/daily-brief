import {
  Accordion as UiAccordion,
  AccordionHeader as UiAccordionHeader,
  AccordionItem as UiAccordionItem,
  AccordionPanel as UiAccordionPanel,
  AccordionTrigger as UiAccordionTrigger,
} from "@ui-sdk/react/accordion";
import { ChevronDown } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

export interface AccordionProps {
  multiple?: boolean;
  defaultValue?: string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
  children: React.ReactNode;
}

export function Accordion({
  multiple = false,
  defaultValue,
  value,
  onValueChange,
  className,
  children,
}: AccordionProps) {
  return (
    <UiAccordion
      multiple={multiple}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange ? (next) => onValueChange(next) : undefined}
      hiddenUntilFound
      className={cn("w-full", className)}
    >
      {children}
    </UiAccordion>
  );
}

export function AccordionItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <UiAccordionItem
      value={value}
      className={cn("border-b border-border/70 last:border-b-0", className)}
    >
      {children}
    </UiAccordionItem>
  );
}

export function AccordionTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <UiAccordionHeader className="m-0">
      <UiAccordionTrigger
        className={cn(
          "flex w-full items-center justify-between gap-3 py-3.5 text-left text-[15px] font-semibold text-foreground transition-colors hover:text-primary cursor-pointer",
          className
        )}
      >
        <span>{children}</span>
        <ChevronDown
          aria-hidden="true"
          className="ui-chevron h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200"
        />
      </UiAccordionTrigger>
    </UiAccordionHeader>
  );
}

export function AccordionContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <UiAccordionPanel className="text-[15px]">
      <div className={cn("pb-4 pt-1", className)}>{children}</div>
    </UiAccordionPanel>
  );
}
