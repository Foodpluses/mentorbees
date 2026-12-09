import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const pages = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/register?role=mentor", label: "Become a mentor" },
  { href: "/mentors", label: "Mentors" },
  { href: "/posts", label: "Posts" },
  { href: "/code-of-conduct", label: "Code of Conduct" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/success-stories", label: "Success Stories" },
  { href: "/faqs", label: "FAQs" },
  { href: "/blog", label: "Blog" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-navy text-cream safe-pb">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-5 sm:py-12 md:grid-cols-[1.2fr_1fr_1fr] md:gap-10 md:px-8 md:py-14">
        <div>
          <Logo variant="light" className="[&_span]:text-cream" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
            Connecting mentees with mentors who genuinely enjoy helping people
            grow into interview-ready, job-ready professionals.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-honey sm:text-sm">
            Pages
          </h4>
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-cream/75">
            {pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="hover:text-cream">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-honey sm:text-sm">
            Contact
          </h4>
          <p className="mt-3 text-sm text-cream/75 sm:mt-4">
            Drop us a message and we&apos;ll get back within one business day.
          </p>
          <Link href="/contact" className="btn-honey mt-4 inline-flex text-sm sm:mt-5">
            Contact us
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-cream/55 sm:px-5 sm:py-5 sm:text-xs md:px-8">
        Copyright © {new Date().getFullYear()} Mentorbees | All Rights Reserved
      </div>
    </footer>
  );
}
