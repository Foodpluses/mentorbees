"use client";

import { cn } from "@/lib/utils";

export type AdminTabItem = {
  id: string;
  label: string;
};

export function AdminTabs({
  tabs,
  active,
  onChange,
  className,
}: {
  tabs: AdminTabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex flex-wrap gap-1 rounded-full border border-[#e4e1db] bg-[#faf9f7] p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition",
              selected
                ? "bg-navy text-white shadow-sm"
                : "text-ink-soft hover:bg-white hover:text-navy",
            )}
            style={selected ? { color: "#ffffff" } : undefined}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
