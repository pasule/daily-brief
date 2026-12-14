import {
  Tabs as UiTabs,
  TabsIndicator as UiTabsIndicator,
  TabsList as UiTabsList,
  TabsPanel as UiTabsPanel,
  TabsTab as UiTabsTab,
} from "@ui-sdk/react/tabs";
import type * as React from "react";
import { cn } from "@/lib/utils";

export interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}

export function Tabs({
  defaultValue,
  value,
  onValueChange,
  className,
  children,
}: TabsProps) {
  return (
    <UiTabs
      defaultValue={defaultValue}
      value={value}
      onValueChange={
        onValueChange ? (next) => { if (next !== null) onValueChange(next); } : undefined
      }
      className={cn("w-full", className)}
    >
      {children}
    </UiTabs>
  );
}

export function TabsList({
  className,
  ariaLabel = "标签切换",
  children,
}: {
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <UiTabsList aria-label={ariaLabel} className={cn("max-w-full", className)}>
      {children}
      <UiTabsIndicator followHover />
    </UiTabsList>
  );
}

export function TabsTrigger({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <UiTabsTab value={value} className={cn(className)}>
      {children}
    </UiTabsTab>
  );
}

export function TabsContent({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <UiTabsPanel value={value} className={cn("mt-4 outline-none", className)}>
      {children}
    </UiTabsPanel>
  );
}
