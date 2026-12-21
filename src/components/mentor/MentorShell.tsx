"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  ChevronDown,
  Clock3,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Users,
  Wallet,
  BookOpen,
  Briefcase,
  UserRound,
  X,
  CalendarCheck2,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { PortalFooter } from "@/components/layout/PortalFooter";
import { PortalSwitcher } from "@/components/portal/PortalSwitcher";
import { TopBarNotifications } from "@/components/portal/TopBarNotifications";
import { Logo } from "@/components/ui/Logo";
import { cn, initials } from "@/lib/utils";

const primaryNav = [
  { href: "/mentor", label: "Home", icon: Home, exact: true },
  { href: "/mentor/bookings", label: "Bookings", icon: CalendarCheck2 },
  { href: "/mentor/mentees", label: "Mentees", icon: Users },
  { href: "/mentor/jobs", label: "Jobs", icon: Briefcase },
  { href: "/mentor/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/mentor/availability", label: "Availability", icon: Clock3 },
];

const accountLinks = [
  { href: "/mentor", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mentor/profile", label: "Profile", icon: UserRound },
  { href: "/mentor/messages", label: "Messages", icon: MessageSquare },
  { href: "/mentor/resources", label: "Resources", icon: BookOpen },
  { href: "/mentor/payouts", label: "Payouts", icon: Wallet },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === "/mentor") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MentorShell({
  children,
  userName,
  userEmail,
  approved,
  canSwitchToMentee = false,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail?: string;
  approved?: boolean;
  canSwitchToMentee?: boolean;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [first = "A", last = ""] = userName.split(" ");

  useEffect(() => setMounted(true), []);

  // Keep mentor presence fresh while the portal is open
  useEffect(() => {
    let cancelled = false;
    const ping = () => {
      if (cancelled || document.visibilityState === "hidden") return;
      void fetch("/api/presence", { method: "POST" }).catch(() => {});
    };
    ping();
    const id = window.setInterval(ping, 45_000);
    const onVis = () => {
      if (document.visibilityState === "visible") ping();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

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
              className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-[#faf9f7] shadow-[var(--shadow)] safe-pb">
              <div className="flex items-center justify-between border-b border-[#e8e5df] px-4 py-3">
                <Logo compact className="[&_img]:!h-9" href="/mentor" />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e4e1db] bg-white"
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-3">
                {primaryNav.map((item) => {
                  const active = isActive(pathname, item.href, item.exact);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "mb-0.5 flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-[14px] font-medium transition",
                        active
                          ? "bg-[#141c2c] text-white"
                          : "text-ink-soft hover:bg-[#f2f0ec] hover:text-navy",
                      )}
                      style={active ? { color: "#ffffff" } : undefined}
                    >
                      <Icon size={15} className={active ? "text-white" : "text-muted"} />
                      {item.label}
                    </Link>
                  );
                })}
                <div className="my-3 border-t border-[#e8e5df]" />
                {accountLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="mb-0.5 flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[13.5px] text-ink-soft hover:bg-[#f2f0ec] hover:text-navy"
                    >
                      <Icon size={14} className="text-muted" />
                      {link.label}
                    </Link>
                  );
                })}
                {canSwitchToMentee ? (
                  <div className="mt-2" onClick={() => setDrawerOpen(false)}>
                    <PortalSwitcher current="mentor" />
                  </div>
                ) : null}
              </nav>
              <div className="border-t border-[#e8e5df] p-3">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex w-full items-center gap-2 rounded-full px-3.5 py-2 text-[13px] text-ink-soft hover:bg-[#f2f0ec]"
                >
                  <LogOut size={14} /> Log out
                </button>
              </div>
            </aside>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="flex min-h-dvh flex-col bg-[#faf9f7]">
      <header className="sticky top-0 z-40 border-b border-[#e8e5df] bg-[#faf9f7]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo compact href="/mentor" className="min-w-0 [&_img]:!h-9 sm:[&_img]:!h-10" />
            <span className="hidden items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy sm:inline-flex">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  approved ? "bg-[#1f8a5b]" : "bg-honey",
                )}
              />
              {approved ? "Published" : "Pending review"}
            </span>
          </div>

          <nav className="hidden items-center gap-0.5 rounded-full border border-[#e8e5df] bg-[#f2f0ec]/90 p-1 lg:flex">
            {primaryNav.map((item) => {
              const active = isActive(pathname, item.href, item.exact);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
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
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {!pathname.startsWith("/mentor/payouts") && (
              <Link
                href="/mentor/payouts"
                className="hidden h-8.5 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3 text-[12px] font-semibold text-ink-soft transition hover:border-navy/25 hover:text-navy sm:inline-flex"
              >
                <Wallet size={13} /> Payouts
              </Link>
            )}
            <TopBarNotifications portal="mentor" />
            <Link
              href="/mentor/resources"
              className="hidden h-8.5 w-8.5 items-center justify-center rounded-full border border-[#e4e1db] bg-white text-ink-soft transition hover:border-navy/25 hover:text-navy sm:inline-flex"
              aria-label="Resources"
              title="Resources"
            >
              <BookOpen size={14} />
            </Link>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white py-1 pr-2 pl-1 shadow-[0_1px_2px_rgba(12,18,30,0.03)] transition hover:border-navy/25"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-[10.5px] font-semibold"
                  style={{ color: "#ffffff" }}
                >
                  {initials(first, last || first)}
                </span>
                <ChevronDown size={13} className="text-muted" />
              </button>
              {menuOpen && (
                <>
                  <button
                    type="button"
                    className="fixed inset-0 z-40 cursor-default"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-[#e8e5df] bg-white shadow-[var(--shadow)]">
                    <div className="border-b border-[#ece9e3] px-3.5 py-2.5">
                      <p className="truncate text-[13px] font-semibold text-navy">{userName}</p>
                      <p className="truncate text-[11.5px] text-muted">{userEmail}</p>
                    </div>
                    <div className="p-1.5">
                      {accountLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                          >
                            <Icon size={14} className="shrink-0 text-muted" />
                            {link.label}
                          </Link>
                        );
                      })}
                      {canSwitchToMentee ? (
                        <div className="my-1" onClick={() => setMenuOpen(false)}>
                          <PortalSwitcher current="mentor" />
                        </div>
                      ) : null}
                      <div className="my-1 border-t border-[#ece9e3]" />
                      <Link
                        href="/"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                      >
                        <ExternalLink size={14} className="shrink-0 text-muted" /> View site
                      </Link>
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                      >
                        <LogOut size={14} className="shrink-0 text-muted" /> Log out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e1db] bg-white text-navy lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-5 md:px-8 md:py-7">
        {children}
      </main>
      <PortalFooter variant="mentor" />
      {drawer}
    </div>
  );
}
