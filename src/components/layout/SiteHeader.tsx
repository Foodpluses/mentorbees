"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  CreditCard,
  HelpCircle,
  LogIn,
  Mail,
  Menu,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/features", label: "Features", icon: Award },
  { href: "/mentors", label: "Mentors", icon: Users },
  { href: "/pricing", label: "Pricing", icon: CreditCard },
  { href: "/how-it-works", label: "How it works", icon: Compass },
  { href: "/posts", label: "Posts", icon: Briefcase },
  { href: "/blog", label: "Blog", icon: BookOpen },
  { href: "/success-stories", label: "Success stories", icon: Award },
  { href: "/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/contact", label: "Contact", icon: Mail },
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
      <header className="sticky top-0 z-40 border-b border-[#e8e5df] bg-[#faf9f7]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 md:px-8">
          <Logo compact className="min-w-0 [&_img]:!h-9 sm:[&_img]:!h-10" />

          <nav className="hidden items-center gap-0.5 rounded-full border border-[#e8e5df] bg-[#f2f0ec]/90 p-1 lg:flex">
            {links.slice(0, 5).map((link) => {
              const active = pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition",
                    active
                      ? "bg-[#141c2c] text-white shadow-[0_1px_2px_rgba(12,18,30,0.18)]"
                      : "text-ink-soft hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  <Icon
                    size={13.5}
                    className={active ? "text-white" : "text-muted"}
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {!pathname.startsWith("/login") && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-semibold text-ink-soft transition hover:bg-[#f2f0ec] hover:text-navy"
              >
                <LogIn size={13.5} className="text-muted" />
                Sign in
              </Link>
            )}
            {!pathname.startsWith("/register") && (
              <Link
                href="/register"
                className="btn-primary !px-4 !py-2 text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                Join free
                <ArrowUpRight size={13.5} />
              </Link>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e4e1db] bg-white text-navy lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu size={17} />
          </button>
        </div>
      </header>
      {menu}
    </>
  );
}
