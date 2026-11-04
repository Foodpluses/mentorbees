"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

type Option = { id: string; name: string };

export function ChipMultiSelect({
  label,
  hint,
  options,
  value,
  onChange,
  required = false,
  emptyLabel = "No matches",
}: {
  label: string;
  hint?: string;
  options: Option[];
  value: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
  emptyLabel?: string;
}) {
  const [query, setQuery] = useState("");

  const selected = useMemo(
    () => options.filter((o) => value.includes(o.id)),
    [options, value]
  );

  const available = useMemo(() => {
    const unselected = options.filter((o) => !value.includes(o.id));
    const q = query.trim().toLowerCase();
    if (!q) return unselected;
    return unselected.filter((o) => o.name.toLowerCase().includes(q));
  }, [options, value, query]);

  function select(id: string) {
    if (value.includes(id)) return;
    onChange([...value, id]);
  }

  function remove(id: string) {
    onChange(value.filter((v) => v !== id));
  }

  return (
    <div className="sm:col-span-2">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="label-field mb-0">
            {label}
            {required ? " *" : ""}
          </p>
          {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
        <p className="text-xs font-medium text-ink-soft">
          {value.length} selected
        </p>
      </div>

      <div className="mb-3 min-h-[2.5rem] rounded-[1.15rem] border border-dashed border-line bg-[#fafbfc] p-3">
        {selected.length === 0 ? (
          <p className="text-xs text-muted">Selected items will appear here</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selected.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => remove(item.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-navy px-3 py-1.5 text-xs font-medium text-white transition hover:bg-navy-deep"
              >
                {item.name}
                <X size={12} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-[1.15rem] border border-line bg-white">
        <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
          <Search size={15} className="shrink-0 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}…`}
            className="w-full bg-transparent text-[0.875rem] leading-[1.4] text-ink outline-none placeholder:text-muted placeholder:text-[0.875rem]"
          />
        </div>
        <div className="max-h-48 overflow-y-auto p-2">
          {available.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-muted">
              {options.length > 0 && value.length === options.length
                ? "All options selected"
                : emptyLabel}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {available.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => select(option.id)}
                  className="inline-flex items-center rounded-full border border-line bg-[#fafbfc] px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-navy/25 hover:text-navy"
                >
                  {option.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
