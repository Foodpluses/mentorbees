"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FolderKanban,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Award,
  Bookmark,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { PortalFooter } from "@/components/layout/PortalFooter";
import { PortalSwitcher } from "@/components/portal/PortalSwitcher";
import { TopBarNotifications } from "@/components/portal/TopBarNotifications";
import { Logo } from "@/components/ui/Logo";
import { cn, initials } from "@/lib/utils";

const primaryNav = [
  { href: "/mentee", label: "Home", icon: Home, exact: true },
  { href: "/mentee/mentors", label: "Mentors", icon: Users },
  { href: "/mentee/posts", label: "Posts", icon: Briefcase, exact: true },
  { href: "/mentee/project", label: "Projects", icon: FolderKanban },
  { href: "/mentee/companies", label: "Companies", icon: Building2 },
];

const accountLinks = [
  { href: "/mentee", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mentee/profile", label: "My account", icon: UserRound },
  { href: "/mentee/mentors?saved=1", label: "Saved mentors", icon: Bookmark },
  { href: "/mentee/membership", label: "Membership", icon: CreditCard },
  { href: "/mentee/pricing", label: "Upgrade plan", icon: Award },
  { href: "/mentee/messages", label: "Messages", icon: MessageSquare },
  { href: "/mentee/meetings", label: "Meetings", icon: CalendarDays },
  { href: "/mentee/services", label: "Services", icon: Layers },
  { href: "/mentee/resources", label: "Resources", icon: BookOpen },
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
              className="absolute inset-0 bg-navy/45 backdrop-blur-[2px]"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-[#faf9f7] shadow-[var(--shadow)] safe-pb">
              <div className="flex items-center justify-between border-b border-[#e8e5df] px-4 py-3">
                <Logo compact className="[&_img]:!h-9" href="/mentee" />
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
                <Link
                  href="/mentee/posts/new"
                  onClick={() => setDrawerOpen(false)}
                  className="mb-3 flex items-center justify-center gap-1.5 rounded-full bg-navy px-4 py-2.5 text-[13px] font-semibold text-white"
                  style={{ color: "#ffffff" }}
                >
                  <PlusCircle size={15} />
                  Post a job
                </Link>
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
                      key={link.href + link.label}
                      href={link.href}
                      onClick={() => setDrawerOpen(false)}
                      className="mb-0.5 flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[13.5px] text-ink-soft hover:bg-[#f2f0ec] hover:text-navy"
                    >
                      <Icon size={14} className="text-muted" />
                      {link.label}
                    </Link>
                  );
                })}
                {canSwitchToMentor ? (
                  <div className="mt-2" onClick={() => setDrawerOpen(false)}>
                    <PortalSwitcher current="mentee" />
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
            <Logo compact href="/mentee" className="min-w-0 [&_img]:!h-9 sm:[&_img]:!h-10" />
            {planName ? (
              <span className="hidden items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy sm:inline-flex">
                <span className="size-1.5 rounded-full bg-honey" />
                {planName}
              </span>
            ) : null}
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
            {pathname !== "/mentee/posts/new" && (
              <Link
                href="/mentee/posts/new"
                className="hidden h-8.5 items-center gap-1.5 rounded-full bg-navy px-3.5 text-[12px] font-semibold text-white shadow-[0_1px_2px_rgba(12,18,30,0.16)] transition hover:bg-navy-deep sm:inline-flex"
                style={{ color: "#ffffff" }}
              >
                <PlusCircle size={13.5} />
                Post ask
              </Link>
            )}
            <TopBarNotifications portal="mentee" />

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
                    <div className="flex items-center justify-between gap-2 border-b border-[#ece9e3] px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-navy">{userName}</p>
                        <p className="truncate text-[11.5px] text-muted">{userEmail}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#f2f0ec] px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                        {currency}
                      </span>
                    </div>
                    <div className="p-1.5">
                      {accountLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.href + link.label}
                            href={link.href}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                          >
                            <Icon size={14} className="shrink-0 text-muted" />
                            {link.label}
                          </Link>
                        );
                      })}
                      {canSwitchToMentor ? (
                        <div className="my-1" onClick={() => setMenuOpen(false)}>
                          <PortalSwitcher current="mentee" />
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
      <PortalFooter variant="mentee" />
      {drawer}
    </div>
  );
}
