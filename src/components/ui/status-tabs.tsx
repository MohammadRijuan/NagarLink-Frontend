"use client";

import { Tabs } from "@base-ui/react/tabs";

export type StatusTab<T extends string> = {
  value: T;
  label: string;
  count?: number;
};

export function StatusTabs<T extends string>({
  value,
  onValueChange,
  tabs,
  ariaLabel,
}: {
  value: T;
  onValueChange: (value: T) => void;
  tabs: StatusTab<T>[];
  ariaLabel: string;
}) {
  return (
    <Tabs.Root
      value={value}
      onValueChange={(nextValue) => onValueChange(nextValue as T)}
      className="w-full"
    >
      <Tabs.List
        aria-label={ariaLabel}
        className="flex max-w-full gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => (
          <Tabs.Tab
            key={tab.value}
            value={tab.value}
            className="relative shrink-0 px-3 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground data-[selected]:text-primary"
          >
            {tab.label}
            {typeof tab.count === "number" ? (
              <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                {tab.count}
              </span>
            ) : null}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
}
