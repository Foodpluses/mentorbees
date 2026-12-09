"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Plus,
  Strikethrough,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureItem = {
  id: string;
  text: string;
  struck: boolean;
};

function parseInitial(raw?: string): FeatureItem[] {
  if (!raw?.trim()) {
    return [{ id: "f-0", text: "", struck: false }];
  }
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const struck = line.startsWith("~~");
      return {
        id: `f-${i}-${Math.random().toString(36).slice(2, 6)}`,
        text: struck ? line.replace(/^~~/, "").trim() : line,
        struck,
      };
    });
}

function serialize(items: FeatureItem[]): string {
  return items
    .map((item) => {
      const clean = item.text.trim();
      if (!clean) return "";
      return item.struck ? `~~${clean}` : clean;
    })
    .filter(Boolean)
    .join("\n");
}

export function FeatureListEditor({
  name = "features",
  defaultValue,
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [items, setItems] = useState<FeatureItem[]>(() =>
    parseInitial(defaultValue),
  );
  const [draft, setDraft] = useState("");

  const addItem = (text = draft) => {
    const clean = text.trim();
    if (!clean) return;
    setItems((prev) => [
      ...prev.filter((it) => it.text.trim().length > 0),
      {
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
        struck: false,
      },
    ]);
    setDraft("");
  };

  const updateText = (id: string, text: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, text } : it)),
    );
  };

  const toggleStrike = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, struck: !it.struck } : it)),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const serialized = serialize(items);

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={serialized} />

      <div className="rounded-xl border border-[#e4e1db] bg-[#faf9f7] p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-semibold text-ink-soft tabular-nums">
            {items.filter((i) => i.text.trim()).length} feature
            {items.filter((i) => i.text.trim()).length === 1 ? "" : "s"}
          </span>
          <span className="text-[10.5px] text-muted">
            Click <strong className="font-semibold text-navy">S</strong> to strike out an excluded item
          </span>
        </div>

        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 transition",
                item.struck
                  ? "border-[#ece9e3] bg-[#faf9f7]"
                  : "border-[#e4e1db] focus-within:border-navy/35",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                  item.struck
                    ? "bg-[#f2f0ec] text-muted"
                    : "bg-[#e6f4ed] text-success",
                )}
              >
                {item.struck ? (
                  <X size={10} strokeWidth={2.5} />
                ) : (
                  <Check size={10} strokeWidth={2.5} />
                )}
              </span>

              <input
                type="text"
                value={item.text}
                onChange={(e) => updateText(item.id, e.target.value)}
                placeholder="e.g. 2 live mock interview sessions"
                className={cn(
                  "min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted/70",
                  item.struck
                    ? "text-muted line-through"
                    : "font-medium text-navy",
                )}
              />

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => toggleStrike(item.id)}
                  title={
                    item.struck
                      ? "Mark as included"
                      : "Strike through (excluded)"
                  }
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-md border text-[11px] transition",
                    item.struck
                      ? "border-[#141c2c] bg-[#141c2c] text-white"
                      : "border-transparent text-muted hover:border-[#e4e1db] hover:bg-[#faf9f7] hover:text-navy",
                  )}
                  style={item.struck ? { color: "#ffffff" } : undefined}
                >
                  <Strikethrough size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  title="Move up"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-[#faf9f7] hover:text-navy disabled:opacity-30"
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  title="Move down"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-[#faf9f7] hover:text-navy disabled:opacity-30"
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  title="Remove feature"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Incremental add bar */}
        <div className="mt-2 flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem();
              }
            }}
            placeholder="Add a feature and press Enter…"
            className="h-8 min-w-0 flex-1 rounded-lg border border-dashed border-[#d8d3c9] bg-white px-2.5 text-[12.5px] text-navy outline-none transition placeholder:text-muted focus:border-solid focus:border-navy/40"
          />
          <button
            type="button"
            onClick={() => addItem()}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#e4e1db] bg-white px-2.5 text-[12px] font-semibold text-navy transition hover:border-navy/25 hover:bg-[#f6f4f0]"
          >
            <Plus size={12.5} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
