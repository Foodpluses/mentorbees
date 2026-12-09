import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import {
  portalDotOverlayStyle,
  portalSurfaceStyle,
} from "@/lib/portal-surface";

type PortalFooterProps = {
  variant?: "mentee" | "mentor";
};

const legal = [
  { href: "/code-of-conduct", label: "Code of conduct" },
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy", label: "Privacy policy" },
];

const discover = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/success-stories", label: "Success stories" },
  { href: "/faqs", label: "FAQs" },
  { href: "/blog", label: "Blog" },
];

function menteeWorkspace() {
  return [
    { href: "/mentee", label: "Home" },
    { href: "/mentee/mentors", label: "Browse mentors" },
    { href: "/mentee/posts/new", label: "Post a job" },
    { href: "/mentee/posts", label: "Current posts" },
    { href: "/mentee/companies", label: "Companies" },
    { href: "/mentee/membership", label: "Membership" },
  ];
}

function mentorWorkspace() {
  return [
    { href: "/mentor", label: "Home" },
    { href: "/mentor/bookings", label: "Bookings" },
    { href: "/mentor/mentees", label: "Mentees" },
    { href: "/mentor/calendar", label: "Calendar" },
    { href: "/mentor/resources", label: "Resources" },
    { href: "/mentor/payouts", label: "Payouts" },
  ];
}

function Column({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-honey">
        {title}
      </h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1 text-[13px] text-white/70 transition hover:text-white"
            >
              {link.label}
              <ArrowUpRight
                size={12}
                className="opacity-0 transition group-hover:opacity-70"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PortalFooter({ variant = "mentee" }: PortalFooterProps) {
  const workspace =
    variant === "mentor" ? mentorWorkspace() : menteeWorkspace();
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative mt-auto overflow-hidden"
      style={portalSurfaceStyle}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={portalDotOverlayStyle}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(232,195,90,0.55), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-5 md:px-8 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1.85fr] lg:gap-14">
          <div>
            <Logo
              compact
              variant="light"
              href={variant === "mentor" ? "/mentor" : "/mentee"}
              className="[&_img]:!h-11 [&_span]:text-white"
            />
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-white/65">
              Connecting mentees with mentors that genuinely enjoy helping
              people grow interview-ready and job-ready.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-honey px-5 text-[13px] font-semibold text-navy transition hover:bg-[#e8c35a]"
            >
              <Mail size={15} />
              Contact us
            </Link>
            <p className="mt-4 text-[12px] text-white/45">
              We usually reply within one business day.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <Column title="Workspace" links={workspace} />
            <Column title="Discover" links={discover} />
            <Column
              title="Community"
              links={[
                { href: "/mentors", label: "Mentors" },
                { href: "/posts", label: "Posts" },
                {
                  href:
                    variant === "mentor"
                      ? "/register?role=mentee"
                      : "/register?role=mentor",
                  label:
                    variant === "mentor" ? "Invite a mentee" : "Become a mentor",
                },
                { href: "/", label: "Public site" },
              ]}
            />
            <Column title="Legal" links={legal} />
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-black/25 safe-pb">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:px-5 sm:text-left md:px-8">
          <p className="text-[11px] tracking-[0.02em] text-white/50">
            Copyright © {year} Mentorbees · All rights reserved
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-white/45">
            <Link href="/privacy" className="hover:text-white/75">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white/75">
              Terms
            </Link>
            <Link href="/faqs" className="hover:text-white/75">
              Help
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
