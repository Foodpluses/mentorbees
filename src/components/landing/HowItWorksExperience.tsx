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
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  HowItWorksConfig,
  HowItWorksPillar,
} from "@/lib/landing/how-it-works-settings";

const PILLAR_ICONS: Record<HowItWorksPillar["icon"], LucideIcon> = {
  shield: ShieldCheck,
  calendar: CalendarCheck2,
  message: MessageSquare,
  book: BookOpen,
};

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

export function HowItWorksExperience({ config }: { config: HowItWorksConfig }) {
  const [path, setPath] = useState<"mentee" | "mentor">("mentee");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const pathSteps = path === "mentee" ? config.menteeSteps : config.mentorSteps;

  return (
    <div className="bg-[#faf9f7]">
      <section className="relative overflow-hidden border-b border-[#e8e5df]">
        <div className="absolute inset-0">
          <Image
            src={config.heroImage}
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
              {config.heroEyebrow}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl md:text-[3.25rem]">
              {config.heroTitleLine1}
              <br />
              {config.heroTitleLine2}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75">
              {config.heroSubtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/register?role=mentee" className="btn-honey !h-11 !px-5">
                {config.heroCtaMentee}
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/register?role=mentor"
                className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                style={{ color: "#ffffff" }}
              >
                {config.heroCtaMentor}
              </Link>
            </div>
          </div>

          <div className="mb-tray hidden p-1.5 lg:block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[14px]">
              <Image
                src={config.heroSideImage}
                alt=""
                fill
                className="object-cover"
                sizes="420px"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d1422] via-[#0d1422]/70 to-transparent p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-honey">
                  {config.heroSideEyebrow}
                </p>
                <p className="mt-1 text-[14px] font-semibold text-white">
                  {config.heroSideTitle}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="paths" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{config.pathsEyebrow}</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              {config.pathsTitle}
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] text-ink-soft">
              {config.pathsSubtitle}
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Choose your path"
            className="inline-flex self-start rounded-full border border-[#e4e1db] bg-white p-1"
          >
            {(
              [
                { id: "mentee" as const, label: config.menteeTabLabel },
                { id: "mentor" as const, label: config.mentorTabLabel },
              ]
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
                    ? config.menteePanelImage
                    : config.mentorPanelImage
                }
                alt=""
                fill
                className="object-cover opacity-85"
                sizes="(max-width: 1024px) 100vw, 45vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1422] via-[#0d1422]/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                  {path === "mentee"
                    ? config.menteePanelEyebrow
                    : config.mentorPanelEyebrow}
                </p>
                <h3 className="mt-1.5 font-display text-2xl text-white">
                  {path === "mentee"
                    ? config.menteePanelTitle
                    : config.mentorPanelTitle}
                </h3>
                <Link
                  href={
                    path === "mentee"
                      ? "/register?role=mentee"
                      : "/register?role=mentor"
                  }
                  className="btn-honey mt-4 inline-flex text-[12.5px]"
                >
                  {path === "mentee"
                    ? config.menteePanelCta
                    : config.mentorPanelCta}
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>

            <div className="grid gap-1.5 sm:grid-cols-2">
              {pathSteps.map((step, idx) => {
                const active = activeStep === idx;
                return (
                  <button
                    key={`${path}-${step.num}-${idx}`}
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

      <section
        id="how-it-works"
        className="border-y border-[#e8e5df] bg-white py-14 md:py-16"
      >
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mb-8 max-w-2xl">
            <Eyebrow>{config.journeyEyebrow}</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              {config.journeyTitle}
            </h2>
            <p className="mt-2 text-[14.5px] text-ink-soft">
              {config.journeySubtitle}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {config.journey.map((item, idx) => (
              <article
                key={`${item.num}-${item.title}`}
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

      <section className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{config.pillarsEyebrow}</Eyebrow>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
              {config.pillarsTitle}
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
          >
            {config.pillarsCtaLabel}
            <ArrowUpRight size={13.5} />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {config.pillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.icon] || ShieldCheck;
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

      <section className="px-4 pb-6 sm:px-5 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-tray p-1.5">
            <div className="relative overflow-hidden rounded-[15px]">
              <div className="relative min-h-[280px] sm:min-h-[320px]">
                <Image
                  src={config.storyImage}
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
                    {config.storyEyebrow}
                  </p>
                  <h2 className="mt-2 font-display text-3xl leading-tight text-white sm:text-4xl">
                    {config.storyTitle}
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-white/75">
                    {config.storyBody}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {config.storyBullets.map((item) => (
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

      <section id="questions" className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="mb-7 max-w-2xl">
          <Eyebrow>{config.faqEyebrow}</Eyebrow>
          <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-navy sm:text-4xl">
            {config.faqTitle}
          </h2>
        </div>

        <div className="mb-tray p-1.5">
          <div className="overflow-hidden rounded-[14px] border border-[#ece9e3] bg-white">
            {config.faqs.map((faq, idx) => {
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

      <section className="px-4 pb-16 sm:px-5 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-tray p-1.5">
            <div className="mb-hero-card px-7 py-10 sm:px-10">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                <Award size={12} />
                {config.ctaEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl text-white sm:text-4xl">
                {config.ctaTitle}
              </h2>
              <p className="mt-2 max-w-xl text-[14px] text-white/70">
                {config.ctaBody}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/register?role=mentee" className="btn-honey">
                  {config.ctaPrimary}
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                  style={{ color: "#ffffff" }}
                >
                  {config.ctaSecondary}
                  <ArrowUpRight size={13.5} />
                </Link>
                <Link
                  href="/mentors"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                  style={{ color: "#ffffff" }}
                >
                  {config.ctaTertiary}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
