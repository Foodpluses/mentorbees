"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function RightSidePanel({
  open,
  onClose,
  title,
  subline,
  widthClass = "max-w-xl",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subline?: string;
  widthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[120] flex justify-end">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-[#0b111d]/45 backdrop-blur-[2px]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative z-10 flex h-full w-full flex-col border-l border-[#e6e2da] bg-white shadow-[-24px_0_60px_-28px_rgba(12,18,30,0.35)]",
          widthClass,
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#ece9e3] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-display text-[1.45rem] leading-tight tracking-[-0.02em] text-navy">
              {title}
            </h2>
            {subline ? (
              <p className="mt-1 text-[12.5px] text-ink-soft">{subline}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e4e1db] text-ink-soft transition hover:border-navy/25 hover:text-navy"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {children}
        </div>
        {footer ? (
          <footer className="shrink-0 border-t border-[#ece9e3] bg-[#faf9f7] px-5 py-4 sm:px-6">
            {footer}
          </footer>
        ) : null}
      </aside>
    </div>,
    document.body,
  );
}
