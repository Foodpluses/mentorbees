import Link from "next/link";
import { ArrowUpRight, Award } from "lucide-react";
import { StatusPill, Tray } from "@/components/ui/Surface";

const steps = [
  {
    step: "01",
    tag: "Onboarding",
    title: "Create your account",
    body: "Join as a mentee for a free 7-day trial, or apply as a mentor with your skills, hourly rate, and weekly availability.",
  },
  {
    step: "02",
    tag: "Matching",
    title: "Choose a plan & mentor",
    body: "Pick Freemium, Medium, Premium, or Optimum. Browse vetted mentors by skill, technology, and target industry.",
  },
  {
    step: "03",
    tag: "Live sessions",
    title: "Book sessions & rehearsals",
    body: "Run mock interviews, live project demos, assessment prep, and 1-on-1 coaching with practising specialists.",
  },
  {
    step: "04",
    tag: "Execution",
    title: "Apply with confidence",
    body: "Pair application support with company-specific interview banks to turn focused practice into real offers.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="bg-[#faf9f7]">
      <section className="hero-wash border-b border-[#e8e5df]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <StatusPill tone="warn">4-Step Path</StatusPill>
          <h1 className="mt-3 font-display text-4xl leading-[1.06] tracking-[-0.03em] text-navy md:text-5xl">
            How it works
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            A clear, structured workflow from your first sign-in to
            interview-ready confidence.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {steps.map((item, i) => (
            <div
              key={item.step}
              className="mb-tray mb-in flex flex-col"
              style={{ ["--mb-delay" as string]: `${i * 55}ms` }}
            >
              <div className="flex items-center justify-between px-3.5 pt-2 pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted tabular-nums">
                  Step {item.step}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                  {item.tag}
                </span>
              </div>
              <article className="mb-card flex-1 p-6">
                <h2 className="font-display text-[1.6rem] leading-tight text-navy">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-[14px] leading-relaxed text-ink-soft">
                  {item.body}
                </p>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Tray delay={220}>
            <div className="mb-hero-card px-7 py-9 sm:px-9">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                <Award size={12} />
                Start today
              </p>
              <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
                Ready to get started?
              </h2>
              <p className="mt-2 max-w-xl text-[14px] text-white/70">
                Create your workspace in under two minutes and book your first
                mentor session.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/register?role=mentee" className="btn-honey">
                  I need a mentor
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                  style={{ color: "#ffffff" }}
                >
                  View pricing
                  <ArrowUpRight size={13.5} />
                </Link>
              </div>
            </div>
          </Tray>
        </div>
      </section>
    </div>
  );
}
