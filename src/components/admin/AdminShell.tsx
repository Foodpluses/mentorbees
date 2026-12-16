"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  MessageSquare,
  FileText,
  Briefcase,
  LogOut,
  BookOpen,
  ExternalLink,
  ChevronDown,
  Menu,
  X,
  Settings,
  Wallet,
  Building2,
  Tags,
  Mail,
  Layers,
  Compass,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { TopBarNotifications } from "@/components/portal/TopBarNotifications";
import { Logo } from "@/components/ui/Logo";
import { cn, initials } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Core",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/mentors", label: "Mentors", icon: BookOpen },
    ],
  },
  {
    label: "Directory",
    items: [
      { href: "/admin/programs", label: "Programs & features", icon: BookOpen },
      { href: "/admin/companies", label: "Companies", icon: Building2 },
      { href: "/admin/taxonomies", label: "Skills & tags", icon: Tags },
      { href: "/admin/posts", label: "Posts", icon: Briefcase },
    ],
  },
  {
    label: "Billing",
    items: [
      { href: "/admin/plans", label: "Plans & coupons", icon: Layers },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
      { href: "/admin/payments", label: "Payments", icon: Wallet },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/admin/messages", label: "Messages", icon: MessageSquare },
      { href: "/admin/blog", label: "Blog", icon: FileText },
      { href: "/admin/settings", label: "App settings", icon: Settings },
      { href: "/admin/settings/how-it-works", label: "How it works", icon: Compass },
      { href: "/admin/settings/email", label: "Email / SMTP", icon: Mail },
    ],
  },
];

const allNav = navGroups.flatMap((g) => g.items);

function activeItem(pathname: string): NavItem | undefined {
  if (pathname === "/admin") return allNav[0];
  return allNav
    .filter(
      (item) =>
        item.href !== "/admin" &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const current = activeItem(pathname)?.href;

  return (
    <nav className="flex flex-col gap-4 px-2.5 py-3">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9b968d]">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = current === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition",
                    active
                      ? "bg-[#141c2c] shadow-[0_1px_2px_rgba(12,18,30,0.18)]"
                      : "text-ink-soft hover:bg-[#f2f0ec] hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  <Icon
                    size={15}
                    strokeWidth={active ? 2 : 1.75}
                    color={active ? "#ffffff" : undefined}
                    className={active ? undefined : "text-muted"}
                  />
                  <span style={active ? { color: "#ffffff" } : undefined}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({
  children,
  userName,
  userEmail,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail?: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [railScrolling, setRailScrolling] = useState(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [first = "A", last = ""] = userName.split(" ");
  const current = activeItem(pathname);

  const handleRailScroll = () => {
    setRailScrolling(true);
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => setRailScrolling(false), 700);
  };

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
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

  return (
    <div className="admin-shell min-h-dvh md:grid md:grid-cols-[236px_1fr]">
      {/* Desktop rail */}
      <aside className="hidden flex-col border-r border-[#e8e5df] bg-[#faf9f7] md:sticky md:top-0 md:flex md:h-dvh">
        <div className="flex items-center justify-between border-b border-[#e8e5df] px-4 py-3">
          <Logo compact href="/admin" className="[&_img]:!h-9" />
          <span className="rounded-full bg-[#141c2c]/8 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-navy">
            Ops
          </span>
        </div>
        <div
          onScroll={handleRailScroll}
          className={cn(
            "sidebar-scroll flex-1 overflow-y-auto",
            railScrolling && "is-scrolling",
          )}
        >
          <NavLinks pathname={pathname} />
        </div>
        <div className="border-t border-[#e8e5df] p-2.5">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full px-3 py-2 text-[12.5px] font-medium text-ink-soft transition hover:bg-[#f2f0ec] hover:text-navy"
          >
            <ExternalLink size={14} className="text-muted" />
            View public site
          </Link>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,300px)] flex-col bg-[#faf9f7] shadow-[var(--shadow)] safe-pb">
            <div className="flex items-center justify-between border-b border-[#e8e5df] px-4 py-3">
              <Logo compact href="/admin" className="[&_img]:!h-9" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e4e1db] bg-white text-ink-soft"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            <div
              onScroll={handleRailScroll}
              className={cn(
                "sidebar-scroll flex-1 overflow-y-auto",
                railScrolling && "is-scrolling",
              )}
            >
              <NavLinks pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
            </div>
            <div className="border-t border-[#e8e5df] p-2.5">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2 rounded-full px-3 py-2 text-[13px] text-ink-soft hover:bg-[#f2f0ec]"
              >
                <ExternalLink size={14} /> View site
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-[13px] text-ink-soft hover:bg-[#f2f0ec]"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col bg-[#faf9f7]">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#e8e5df] bg-[#faf9f7]/90 px-4 py-2.5 backdrop-blur-xl md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e4e1db] bg-white text-navy md:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={16} />
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
              <span className="font-medium text-muted">Console</span>
              <span className="text-muted/50">/</span>
              <span className="truncate font-semibold text-navy">
                {current?.label || "Operations"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <TopBarNotifications portal="admin" />
            <Link
              href="/"
              className="hidden h-8 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3 text-[12px] font-medium text-ink-soft transition hover:border-navy/25 hover:text-navy sm:inline-flex"
            >
              <ExternalLink size={12} />
              Site
            </Link>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-[#e4e1db] bg-white py-1 pr-2.5 pl-1 shadow-[0_1px_2px_rgba(12,18,30,0.03)] transition hover:border-navy/20"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141c2c] text-[10.5px] font-semibold"
                  style={{ color: "#ffffff" }}
                >
                  {initials(first, last || first)}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[12.5px] leading-tight font-semibold text-navy">
                    {userName}
                  </span>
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
                  <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[#e8e5df] bg-white shadow-[var(--shadow)]">
                    <div className="border-b border-[#ece9e3] px-3.5 py-2.5">
                      <p className="text-[13px] font-semibold text-navy">{userName}</p>
                      <p className="truncate text-[11.5px] text-muted">{userEmail || "admin"}</p>
                    </div>
                    <div className="p-1.5">
                      <Link
                        href="/"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                        onClick={() => setMenuOpen(false)}
                      >
                        <ExternalLink size={14} /> View site
                      </Link>
                      <button
                        type="button"
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-ink-soft transition hover:bg-[#f6f4f0] hover:text-navy"
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="safe-pb mx-auto w-full max-w-[1280px] flex-1 px-4 py-5 md:px-6 md:py-6">
          {children}
        </div>
      </div>
    </div>
  );
}
