"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";

export function AdminSideModal({
  open,
  title,
  description,
  closeHref,
  children,
  wide = false,
}: {
  open: boolean;
  title: string;
  description?: string;
  closeHref: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <Link
        href={closeHref}
        className="absolute inset-0 bg-navy/35 backdrop-blur-[1px]"
        aria-label="Close panel"
      />
      <aside
        className={`admin-side-modal absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-white shadow-[var(--shadow)] safe-pb ${
          wide ? "max-w-xl" : "max-w-md"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="min-w-0 pt-0.5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-navy">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[12px] leading-snug text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <Link
            href={closeHref}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line text-ink-soft transition hover:bg-[#f4f6f8] hover:text-navy"
            aria-label="Close"
          >
            <X size={15} strokeWidth={1.75} />
          </Link>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </aside>
    </div>
  );
}

export function AdminModalActions({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mt-auto shrink-0 border-t border-line bg-[#fafbfc] px-4 py-3.5 sm:px-5">
      <div className="admin-modal-actions flex gap-2">{children}</div>
    </div>
  );
}

export function AdminModalBody({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5">
      {children}
    </div>
  );
}
