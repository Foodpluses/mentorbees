"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  PlusCircle,
  Users,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { PortalFooter } from "@/components/layout/PortalFooter";
import { PortalSwitcher } from "@/components/portal/PortalSwitcher";
import { Logo } from "@/components/ui/Logo";
import { cn, initials } from "@/lib/utils";

const primaryNav = [
  { href: "/mentee", label: "Home", icon: Home, exact: true },
  { href: "/mentee/mentors", label: "Browse mentors", icon: Users },
  { href: "/mentee/posts/new", label: "Post a job", icon: PlusCircle },
  { href: "/mentee/posts", label: "Current posts", icon: Briefcase, exact: true },
  { href: "/mentee/companies", label: "Companies", icon: Building2 },
];

const accountLinks = [
  { href: "/mentee", label: "Dashboard" },
  { href: "/mentee/profile", label: "My account" },
  { href: "/mentee/membership", label: "Membership" },
  { href: "/mentee/pricing", label: "Upgrade plan" },
  { href: "/mentee/messages", label: "Messages" },
  { href: "/mentee/meetings", label: "Meetings" },
  { href: "/mentee/mentors", label: "Browse mentors" },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === "/mentee") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MenteeShell({
  children,
  userName,
  userEmail,
  planName,
  currency = "GBP",
  canSwitchToMentor = false,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail?: string;
  planName?: string | null;
  currency?: string;
  canSwitchToMentor?: boolean;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [first = "A", last = ""] = userName.split(" ");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    setDrawerOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const drawer =
    drawerOpen && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-navy/45"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-[var(--shadow)] safe-pb">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <Logo compact className="[&_img]:!h-10" href="/mentee" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line"
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-2 py-3">
                {primaryNav.map((item) => {
                  const active = isActive(pathname, item.href, item.exact);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "mb-0.5 flex items-center gap-2.5 rounded-md px-3 py-3 text-[15px] font-medium",
                        active
                          ? "bg-[#f4f6f8] text-navy"
                          : "text-ink-soft hover:bg-[#f7f8fa] hover:text-navy",
                      )}
                    >
                      <Icon size={16} className="text-muted" />
                      {item.label}
                    </Link>
                  );
                })}
                <div className="my-3 border-t border-line" />
                {accountLinks.map((link) => (
                  <Link
                    key={link.href + link.label}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className="mb-0.5 block rounded-md px-3 py-2.5 text-[14px] text-ink-soft hover:bg-[#f7f8fa] hover:text-navy"
                  >
                    {link.label}
                  </Link>
                ))}
                {canSwitchToMentor ? (
                  <div className="mt-1" onClick={() => setDrawerOpen(false)}>
                    <PortalSwitcher current="mentee" />
                  </div>
                ) : null}
              </nav>
              <div className="border-t border-line p-3">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-[13px] text-ink-soft hover:bg-[#f4f6f8]"
                >
                  <LogOut size={15} /> Log out
                </button>
              </div>
            </aside>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="flex min-h-dvh flex-col bg-[#f7f8fa]">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Logo compact href="/mentee" className="min-w-0 [&_img]:!h-10 sm:[&_img]:!h-12" />
            {planName ? (
              <span className="hidden rounded-md border border-line bg-[#fafbfc] px-2 py-1 text-[11px] font-semibold text-ink-soft sm:inline">
                {planName}
              </span>
            ) : null}
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-[13px] font-semibold transition",
                    active
                      ? "bg-navy text-white"
                      : "text-ink-soft hover:bg-[#f4f6f8] hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className="hidden items-center rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft sm:inline-flex"
              title="Display currency"
            >
              {currency}
            </span>
            <span className="hidden h-9 w-9 items-center justify-center rounded-full border border-line text-muted sm:inline-flex">
              <Bell size={15} />
            </span>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-2 pl-1"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-[11px] font-semibold"
                  style={{ color: "#ffffff" }}
                >
                  {initials(first, last || first)}
                </span>
                <ChevronDown size={14} className="text-muted" />
              </button>
              {menuOpen && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-40 cursor-default"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow)]">
                    <div className="border-b border-line px-4 py-3">
                      <p className="text-sm font-medium text-navy">{userName}</p>
                      <p className="truncate text-xs text-muted">{userEmail}</p>
                    </div>
                    <div className="p-1.5">
                      {accountLinks.map((link) => (
                        <Link
                          key={link.href + link.label}
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className="block rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-[#f4f6f8] hover:text-navy"
                        >
                          {link.label}
                        </Link>
                      ))}
                      {canSwitchToMentor ? (
                        <div onClick={() => setMenuOpen(false)}>
                          <PortalSwitcher current="mentee" />
                        </div>
                      ) : null}
                      <Link
                        href="/"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-[#f4f6f8]"
                      >
                        <ExternalLink size={14} /> View site
                      </Link>
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-[#f4f6f8]"
                      >
                        <LogOut size={14} /> Log out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-navy lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl flex-1 px-4 py-6 sm:px-5 md:px-8 md:py-8">
        {children}
      </main>
      <PortalFooter variant="mentee" />
      {drawer}
    </div>
  );
}
