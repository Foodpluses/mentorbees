"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck2,
  Check,
  ChevronDown,
  Compass,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MENTEE_STEPS = [
  {
    num: "01",
    title: "Create your mentee desk",
    body: "Start a free 7-day trial, set your skills and goals, and unlock the mentor directory.",
  },
  {
    num: "02",
    title: "Choose a plan & mentor",
    body: "Match by specialty, technology, rating, and rate — then request a session against your plan slots.",
  },
  {
    num: "03",
    title: "Meet live & share materials",
    body: "Confirm the booking, join the Zoom call, and keep notes or links inside the protected session thread.",
  },
  {
    num: "04",
    title: "Practice, apply, improve",
    body: "Use interview banks, application assist, and reviews to turn each session into a sharper next attempt.",
  },
];

const MENTOR_STEPS = [
  {
    num: "01",
    title: "Apply as a mentor",
    body: "Share your experience, rate, skills, and weekly availability. Ops reviews and approves your profile.",
  },
  {
    num: "02",
    title: "Publish your public card",
    body: "Complete bio, certifications, and schedule so mentees can discover and book you with confidence.",
  },
  {
    num: "03",
    title: "Confirm sessions & deliver",
    body: "Accept booking requests, attach meeting links, run the session, and share materials in-platform.",
  },
  {
    num: "04",
    title: "Build reputation & earn",
    body: "Collect verified star reviews, stay featured with fast responses, and track payouts from completed work.",
  },
];

const JOURNEY = [
  {
    num: "01",
    tag: "Onboarding",
    title: "Create your account",
    body: "Join as a mentee for a free trial, or apply as a mentor with skills, hourly rate, and weekly availability.",
    image: "/brand/photos/session.jpg",
  },
  {
    num: "02",
    tag: "Matching",
    title: "Choose a plan & mentor",
    body: "Pick Freemium through Optimum, then browse vetted mentors by skill, technology, industry, and rating.",
    image: "/brand/photos/mentor.jpg",
  },
  {
    num: "03",
    tag: "Live sessions",
    title: "Book sessions & rehearsals",
    body: "Run mock interviews, live project demos, assessment prep, and 1-on-1 coaching with practising specialists.",
    image: "/brand/photos/session-2.jpg",
  },
  {
    num: "04",
    tag: "Execution",
    title: "Apply with confidence",
    body: "Pair application support with company-specific interview banks to turn focused practice into real offers.",
    image: "/brand/photos/session-3.jpg",
  },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Protected mentoring",
    body: "Chat stays inside Mentorbees with smart contact-sharing filters so relationships stay professional.",
  },
  {
    icon: CalendarCheck2,
    title: "Plan-aware booking",
    body: "Session allowances follow your membership. Mentors confirm slots and attach meeting links in one flow.",
  },
  {
    icon: MessageSquare,
    title: "Materials & follow-up",
    body: "Share links and notes on each booking so prep and feedback don’t disappear after the call.",
  },
  {
    icon: BookOpen,
    title: "Structured tracks",
    body: "Interview Q&A, live demos, assessment prep, coaching, and application assist — clear outcomes per format.",
  },
];

const FAQS = [
  {
    q: "Do I need a paid plan to start?",
    a: "Mentees get a free 7-day Freemium trial with limited session capacity. Upgrade anytime from Membership when you need more slots.",
  },
  {
    q: "How are mentors vetted?",
    a: "Mentors apply with experience, skills, and availability. An admin reviews and approves profiles before they appear in the public directory.",
  },
  {
    q: "Can I message a mentor before booking?",
    a: "Yes. Start a conversation from a mentor’s profile. Contact details stay on-platform so mentoring stays safe and focused.",
  },
  {
    q: "What happens after I request a session?",
    a: "The mentor reviews the request, accepts or declines, and can attach a meeting URL. You’ll see upcoming sessions on your dashboard banner.",
  },
  {
    q: "How do reviews work?",
    a: "After a completed session, mentees leave a 1–5 star rating and optional comment. Ratings appear on browse cards, detail pages, and the mentor’s profile.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex min-h-[1.75rem] items-center gap-2 rounded-sm bg-[#eceae5] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-navy">
      <span
        className="relative h-[10px] w-[10px] rounded-full border border-navy after:absolute after:inset-[2px] after:rounded-full after:bg-honey"
        aria-hidden
      />
      {children}
    </p>
  );
}

export function HowItWorksExperience() {
  const [path, setPath] = useState<"mentee" | "mentor">("mentee");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const pathSteps = path === "mentee" ? MENTEE_STEPS : MENTOR_STEPS;

  return (
    <div className="bg-[#faf9f7]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#e8e5df]">
        <div className="absolute inset-0">
          <Image
            src="/brand/photos/hero.jpg"
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#141c2c]/78" />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(55% 80% at 90% 5%, rgba(212,160,23,0.28), transparent 65%)",
            }}
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
              <Compass size={12} />
              4-step path
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl md:text-[3.25rem]">
              From first sign-in
              <br />
              to interview-ready.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75">
              Mentorbees is a structured mentoring marketplace — match with
              vetted practitioners, book plan-aware sessions, and keep every
              conversation protected on the platform.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/register?role=mentee" className="btn-honey !h-11 !px-5">
                I need a mentor
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/register?role=mentor"
                className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                style={{ color: "#ffffff" }}
              >
                Become a mentor
              </Link>
            </div>
          </div>

          <div className="mb-tray hidden p-1.5 lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[14px]">
              <Image
                src="/brand/photos/session-2.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="420px"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d1422] via-[#0d1422]/70 to-transparent p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-honey">
                  Live mentoring
                </p>
                <p className="mt-1 text-[14px] font-semibold text-white">
                  One Zoom call away from senior guidance
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual path */}
      <section id="paths" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Choose your path</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              Two sides of the same desk
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] text-ink-soft">
              Whether you need guidance or you give it, the workflow is clear —
              and everything stays inside Mentorbees.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Choose your path"
            className="inline-flex self-start rounded-full border border-[#e4e1db] bg-white p-1"
          >
            {(
              [
                { id: "mentee", label: "I’m a mentee" },
                { id: "mentor", label: "I’m a mentor" },
              ] as const
            ).map((tab) => {
              const active = path === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setPath(tab.id);
                    setActiveStep(0);
                  }}
                  className={cn(
                    "rounded-full px-4 py-2 text-[12.5px] font-semibold transition",
                    active
                      ? "bg-navy text-white"
                      : "text-ink-soft hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-tray p-1.5">
          <div className="grid gap-1.5 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[280px] overflow-hidden rounded-[14px] bg-[#141c2c] sm:min-h-[360px]">
              <Image
                src={
                  path === "mentee"
                    ? "/brand/photos/session.jpg"
                    : "/brand/photos/mentor.jpg"
                }
                alt=""
                fill
                className="object-cover opacity-85"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1422] via-[#0d1422]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                  {path === "mentee" ? "For mentees" : "For mentors"}
                </p>
                <h3 className="mt-1.5 font-display text-2xl text-white">
                  {path === "mentee"
                    ? "Book practice that matches your next interview"
                    : "Share expertise and grow a verified reputation"}
                </h3>
                <Link
                  href={
                    path === "mentee"
                      ? "/register?role=mentee"
                      : "/register?role=mentor"
                  }
                  className="btn-honey mt-4 inline-flex text-[12.5px]"
                >
                  {path === "mentee" ? "Start free trial" : "Apply as mentor"}
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="grid gap-1.5 sm:grid-cols-2">
              {pathSteps.map((step, idx) => {
                const active = activeStep === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    onMouseEnter={() => setActiveStep(idx)}
                    className={cn(
                      "flex min-h-[160px] flex-col justify-between rounded-[14px] border p-5 text-left transition duration-300",
                      active
                        ? "border-navy bg-[#141c2c] text-white shadow-[0_12px_32px_rgba(20,28,44,0.18)]"
                        : "border-[#ece9e3] bg-white text-navy hover:border-navy/20",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums",
                        active ? "text-honey" : "text-muted",
                      )}
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3
                        className={cn(
                          "font-display text-[1.25rem] leading-tight",
                          active ? "text-white" : "text-navy",
                        )}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-2 text-[13px] leading-relaxed",
                          active ? "text-white/75" : "text-ink-soft",
                        )}
                      >
                        {step.body}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Shared journey with images */}
      <section
        id="how-it-works"
        className="border-y border-[#e8e5df] bg-white py-14 md:py-16"
      >
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mb-8 max-w-2xl">
            <Eyebrow>Shared marketplace flow</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              How Mentorbees works end to end
            </h2>
            <p className="mt-2 text-[14.5px] text-ink-soft">
              Four stages from account creation to confident applications —
              designed for real interviews and real work.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {JOURNEY.map((item, idx) => (
              <article
                key={item.num}
                className="mb-tray group overflow-hidden"
                style={{ ["--mb-delay" as string]: `${idx * 40}ms` }}
              >
                <div className="mb-card overflow-hidden">
                  <div className="relative h-44 bg-[#f2f0ec] sm:h-48">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d1422]/55 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/35 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm tabular-nums">
                      {item.num} · {item.tag}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="font-display text-[1.55rem] leading-tight text-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                      {item.body}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Built for trust</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              What makes the experience work
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
          >
            Explore programs
            <ArrowUpRight size={13.5} />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="mb-tray p-1.5">
                <article className="mb-card h-full p-5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f2ee] text-navy">
                    <Icon size={16} />
                  </span>
                  <h3 className="mt-4 text-[14.5px] font-semibold text-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                    {pillar.body}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      </section>

      {/* Story / commitment band */}
      <section className="px-4 pb-6 sm:px-5 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-tray p-1.5">
            <div className="relative overflow-hidden rounded-[15px]">
              <div className="relative min-h-[280px] sm:min-h-[320px]">
                <Image
                  src="/brand/photos/pricing.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="1152px"
                />
                <div className="absolute inset-0 bg-[#141c2c]/72" />
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(50% 70% at 85% 20%, rgba(212,160,23,0.25), transparent 65%)",
                  }}
                />
                <div className="relative z-10 flex h-full min-h-[280px] flex-col justify-end p-7 sm:min-h-[320px] sm:p-10 lg:max-w-xl">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                    <Users size={12} />
                    Peace of mind
                  </p>
                  <h2 className="mt-2 font-display text-3xl leading-tight text-white sm:text-4xl">
                    Advice is always one Zoom call away
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-white/75">
                    Book against your plan, meet on your schedule, and keep
                    materials with the session — so progress compounds week to
                    week.
                  </p>
                  <ul className="mt-4 space-y-2">
                    {[
                      "Verified mentors with public star ratings",
                      "Protected chat and booking materials",
                      "Clear session tracks for interviews and demos",
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[13px] text-white/85"
                      >
                        <Check
                          size={14}
                          className="mt-0.5 shrink-0 text-honey"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="questions" className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="mb-7 max-w-2xl">
          <Eyebrow>Questions</Eyebrow>
          <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
            Frequently asked
          </h2>
        </div>

        <div className="mb-tray p-1.5">
          <div className="overflow-hidden rounded-[14px] border border-[#ece9e3] bg-white">
            {FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={cn(
                    "border-b border-[#ece9e3] last:border-b-0",
                    open && "bg-[#faf9f7]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                    aria-expanded={open}
                  >
                    <span className="text-[14.5px] font-semibold text-navy">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        "shrink-0 text-muted transition",
                        open && "rotate-180 text-navy",
                      )}
                    />
                  </button>
                  {open ? (
                    <p className="px-5 pb-5 text-[14px] leading-relaxed text-ink-soft sm:px-6">
                      {faq.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 pb-16 sm:px-5 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-tray p-1.5">
            <div className="mb-hero-card px-7 py-10 sm:px-10">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                <Award size={12} />
                Start today
              </p>
              <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
                Ready when you are
              </h2>
              <p className="mt-2 max-w-xl text-[14px] text-white/70">
                Create your workspace in under two minutes, pick a track, and
                book your first mentor session.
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
                <Link
                  href="/mentors"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                  style={{ color: "#ffffff" }}
                >
                  Browse mentors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
