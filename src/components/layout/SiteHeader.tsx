"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/features", label: "Features" },
  { href: "/mentors", label: "Mentors" },
  { href: "/pricing", label: "Pricing" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/posts", label: "Posts" },
  { href: "/blog", label: "Blog" },
  { href: "/success-stories", label: "Success stories" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const menu =
    open && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-navy/45"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
            />
            <aside
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-[0_0_40px_rgba(12,20,34,0.18)] safe-pb"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
                <Logo
                  compact
                  className="min-w-0 [&_img]:!h-10 [&_img]:!w-auto"
                />
                <button
                  type="button"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line text-navy"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3">
                <ul className="space-y-0.5">
                  {links.map((link) => {
                    const active = pathname.startsWith(link.href);
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center rounded-md px-3 py-3 text-[15px] font-medium transition",
                            active
                              ? "bg-[#f4f6f8] text-navy"
                              : "text-ink hover:bg-[#f7f8fa] hover:text-navy",
                          )}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="shrink-0 border-t border-line bg-[#fafbfc] p-4">
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 w-full items-center justify-center rounded-md bg-navy text-[13px] font-semibold text-white transition hover:bg-navy-deep"
                  style={{ color: "#ffffff" }}
                >
                  Join free
                </Link>
              </div>
            </aside>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-5 md:px-8 md:py-3">
          <Logo compact className="min-w-0" />

          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-soft lg:flex xl:gap-7">
            {links.slice(0, 5).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "transition hover:text-navy",
                  pathname.startsWith(link.href) && "text-navy",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center lg:flex">
            <Link href="/register" className="btn-primary !px-4 !py-2.5 text-sm">
              Join free
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line text-navy lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu size={18} />
          </button>
        </div>
      </header>
      {menu}
    </>
  );
}
