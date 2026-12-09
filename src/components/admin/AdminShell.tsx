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
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { cn, initials } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/mentors", label: "Mentors", icon: BookOpen },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/taxonomies", label: "Taxonomies", icon: Tags },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/plans", label: "Plans", icon: CreditCard },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/settings", label: "App settings", icon: Settings },
  { href: "/admin/settings/email", label: "Email / SMTP", icon: Mail },
  { href: "/admin/posts", label: "Posts", icon: Briefcase },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/blog", label: "Blog", icon: FileText },
];

function isNavActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  // Prefer the longest matching nav item so /admin/settings/email
  // does not also light up /admin/settings.
  const matches = nav
    .filter(
      (item) =>
        item.href !== "/admin" &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length);
  return matches[0]?.href === href;
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-0.5 px-2.5 py-3">
      {nav.map((item) => {
        const active = isNavActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium transition",
              active
                ? "bg-[#162033]"
                : "text-ink-soft hover:bg-[#f4f6f8] hover:text-navy",
            )}
            style={active ? { color: "#ffffff" } : undefined}
          >
            <Icon
              size={16}
              color={active ? "#ffffff" : undefined}
              className={active ? undefined : "text-muted"}
            />
            <span style={active ? { color: "#ffffff" } : undefined}>
              {item.label}
            </span>
          </Link>
        );
      })}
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
  const [first = "A", last = ""] = userName.split(" ");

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
    <div className="admin-shell min-h-dvh md:grid md:grid-cols-[232px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-line bg-white md:sticky md:top-0 md:block md:min-h-dvh">
        <div className="border-b border-line px-4 py-3">
          <Logo compact href="/admin" />
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Admin console
          </p>
        </div>
        <NavLinks pathname={pathname} />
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
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,300px)] flex-col bg-white shadow-[var(--shadow)] safe-pb">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <Logo compact href="/admin" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <p className="px-5 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Admin console
              </p>
              <NavLinks pathname={pathname} onNavigate={() => setDrawerOpen(false)} />
            </div>
            <div className="border-t border-line p-3">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] text-ink-soft hover:bg-[#f4f6f8]"
              >
                <ExternalLink size={15} /> View site
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-[13px] text-ink-soft hover:bg-[#f4f6f8]"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-white/95 px-3 py-2 backdrop-blur-xl sm:px-4 md:px-6 md:py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-navy md:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Mentorbees
              </p>
              <p className="truncate text-[13px] font-semibold text-navy">
                Operations
              </p>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-2 pl-1 transition hover:border-navy/20 sm:gap-3 sm:pr-3 sm:pl-1.5"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#162033] text-[11px] font-semibold sm:h-9 sm:w-9 sm:text-xs"
                style={{ color: "#ffffff" }}
              >
                {initials(first, last || first)}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium text-navy">{userName}</span>
                <span className="block text-xs text-muted">Site Admin</span>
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
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow)]">
                  <div className="border-b border-line px-4 py-3">
                    <p className="text-sm font-medium text-navy">{userName}</p>
                    <p className="truncate text-xs text-muted">{userEmail || "admin"}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-[#f4f6f8] hover:text-navy"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ExternalLink size={14} /> View site
                    </Link>
                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-[#f4f6f8] hover:text-navy"
                    >
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <div className="safe-pb px-3 py-4 sm:px-4 md:px-6 md:py-6">{children}</div>
      </div>
    </div>
  );
}
