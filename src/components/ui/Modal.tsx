"use client";

import Image from "next/image";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  title,
  subline,
  icon: Icon,
  coverImage,
  coverBadge,
  size = "md",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subline?: string;
  icon?: LucideIcon;
  coverImage?: string;
  coverBadge?: string;
  size?: "sm" | "md" | "lg" | "xl";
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

  const widthClass = {
    sm: "max-w-[420px]",
    md: "max-w-[500px]",
    lg: "max-w-[640px]",
    xl: "max-w-4xl",
  }[size];

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-[#0b111d]/50 backdrop-blur-[3px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "mb-in relative z-10 flex max-h-[min(90dvh,780px)] w-full flex-col overflow-hidden rounded-[22px] border border-[#e6e2da] bg-white shadow-[0_32px_80px_-20px_rgba(12,18,30,0.38)]",
          widthClass,
        )}
      >
        {coverImage ? (
          <div className="relative h-[152px] w-full shrink-0 overflow-hidden bg-[#141c2c] sm:h-[168px]">
            <Image
              src={coverImage}
              alt=""
              fill
              unoptimized={coverImage.endsWith(".svg")}
              sizes="(max-width: 640px) 100vw, 640px"
              className="object-cover object-center"
              priority
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(11,17,29,0.22) 0%, rgba(11,17,29,0.08) 45%, rgba(11,17,29,0.62) 100%)",
              }}
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/55"
              style={{ color: "#ffffff" }}
            >
              <X size={14} strokeWidth={2.2} />
            </button>
            {coverBadge ? (
              <span className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-white backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-honey" />
                {coverBadge}
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          className={cn(
            "flex shrink-0 items-start justify-between gap-3 px-5 sm:px-6",
            coverImage ? "pt-4.5 pb-2" : "border-b border-[#ece9e3] py-4",
          )}
        >
          <div className="flex min-w-0 items-start gap-3">
            {!coverImage && Icon ? (
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f0ec] text-navy">
                <Icon size={15} strokeWidth={2} />
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="font-display text-[1.45rem] leading-[1.15] tracking-[-0.025em] text-navy">
                {title}
              </h2>
              {subline ? (
                <p className="mt-1 text-[13px] leading-snug text-ink-soft">
                  {subline}
                </p>
              ) : null}
            </div>
          </div>
          {!coverImage ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e4e1db] bg-[#faf9f7] text-ink-soft transition hover:bg-[#f2f0ec] hover:text-navy"
            >
              <X size={14} strokeWidth={2} />
            </button>
          ) : null}
        </div>

        <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-5 py-3.5 sm:px-6">
          {children}
        </div>

        {footer ? (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[#ece9e3] bg-[#faf9f7] px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
