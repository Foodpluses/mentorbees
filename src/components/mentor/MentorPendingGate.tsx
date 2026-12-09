"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, Mail, Menu, X } from "lucide-react";
import { MentorPendingScene } from "@/components/illustrations/AuthScenes";
import { PortalSwitcher } from "@/components/portal/PortalSwitcher";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/features", label: "Features" },
  { href: "/mentors", label: "Mentors" },
  { href: "/pricing", label: "Pricing" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/blog", label: "Blog" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

export function MentorPendingGate({
  userName,
  userEmail,
  canSwitchToMentee = false,
}: {
  userName: string;
  userEmail?: string;
  canSwitchToMentee?: boolean;
}) {
  const first = userName.split(" ")[0] || "there";
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const mobileMenu =
    menuOpen && mounted
      ? createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-navy/45"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            />
            <aside
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-[0_0_40px_rgba(12,20,34,0.18)]"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
                <Logo compact className="min-w-0 [&_img]:!h-10" />
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-navy"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>
              <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
                {publicLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="mb-0.5 block rounded-md px-3 py-3 text-[15px] font-medium text-ink hover:bg-[#f7f8fa] hover:text-navy"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-3 border-t border-line" />
                {canSwitchToMentee ? (
                  <div className="px-1 py-1" onClick={() => setMenuOpen(false)}>
                    <PortalSwitcher current="mentor" />
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-3 text-[15px] font-medium text-ink-soft hover:bg-[#f7f8fa]"
                >
                  <LogOut size={16} /> Log out
                </button>
              </nav>
            </aside>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#f3f5f8]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(201,162,39,0.16), transparent 55%), radial-gradient(ellipse 60% 40% at 100% 100%, rgba(22,32,51,0.06), transparent 50%)",
        }}
      />

      <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-5 md:px-8 md:py-3">
          <Logo compact href="/" className="min-w-0" />

          <nav className="hidden items-center gap-5 text-sm font-medium text-ink-soft lg:flex xl:gap-6">
            {publicLinks.slice(0, 5).map((link) => (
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

          <div className="flex shrink-0 items-center gap-2">
            {canSwitchToMentee ? (
              <div className="hidden sm:block">
                <PortalSwitcher
                  current="mentor"
                  compact
                  className="!w-auto rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-semibold text-navy hover:border-navy/20 hover:bg-[#f7f8fa]"
                />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="hidden items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-[13px] font-medium text-ink-soft transition hover:bg-[#f7f8fa] hover:text-navy sm:inline-flex"
            >
              <LogOut size={14} />
              Log out
            </button>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line text-navy lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>
      {mobileMenu}

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="w-full max-w-2xl">
          <div className="overflow-hidden rounded-[1.35rem] border border-line bg-white shadow-[0_24px_60px_rgba(12,20,34,0.08)]">
            <div className="border-b border-line bg-[#f7f8fa] px-6 pt-6 sm:px-10 sm:pt-8">
              <MentorPendingScene className="mx-auto max-w-[360px]" />
            </div>

            <div className="px-7 py-8 text-center sm:px-12 sm:py-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-honey-deep">
                Application received
              </p>
              <h1 className="mt-3 font-display text-[1.85rem] leading-tight tracking-[-0.02em] text-navy sm:text-[2.15rem]">
                Thanks, {first} — we’re reviewing your mentor profile
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                You’re signed in. Our team checks every mentor application so
                mentees meet trusted guides. This usually takes a little while —
                we’ll publish your profile as soon as you’re approved.
              </p>

              <div className="mx-auto mt-7 w-full max-w-xl rounded-xl border border-line bg-[#fafbfc] px-5 py-4 text-left sm:px-6 sm:py-5">
                <p className="text-[12px] font-semibold text-navy">While you wait</p>
                <ul className="mt-2 space-y-1.5 text-[13px] leading-snug text-ink-soft">
                  <li>You can still use your mentee desk anytime.</li>
                  <li>Keep an eye on {userEmail || "your email"} for updates.</li>
                  <li>Once approved, your full mentor workspace unlocks.</li>
                </ul>
              </div>

              <div className="mt-8 flex flex-col items-stretch gap-2.5 sm:mx-auto sm:max-w-md">
                {canSwitchToMentee ? (
                  <PortalSwitcher current="mentor" variant="primary" />
                ) : null}
                <a
                  href="mailto:help@mentorbees.com"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white text-[13px] font-semibold text-navy transition hover:border-navy/20 hover:bg-[#f7f8fa]"
                >
                  <Mail size={15} />
                  Contact support
                </a>
                <Link
                  href="/"
                  className="pt-1 text-[13px] font-medium text-ink-soft transition hover:text-navy"
                >
                  Back to Mentorbees home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
