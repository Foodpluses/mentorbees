import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock3,
  Users,
} from "lucide-react";
import { StatusPill, Tray } from "@/components/ui/Surface";
import { ProgramResourceLibrary } from "@/components/landing/ProgramResourceLibrary";
import type { ProgramResourceView } from "@/lib/program-resources";

export type FeatureProgram = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  duration: string | null;
  eyebrow: string | null;
  coverImage: string | null;
  heroImage: string | null;
  audience: string | null;
  highlights: string[];
  outcomes: string[];
  ctaLabel: string | null;
};

function renderBody(body: string) {
  return body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("## ")) {
        return (
          <h2
            key={idx}
            className="pt-2 font-display text-[1.55rem] leading-snug text-navy first:pt-0"
          >
            {block.replace(/^##\s+/, "")}
          </h2>
        );
      }
      return (
        <p
          key={idx}
          className="whitespace-pre-line text-[15px] leading-[1.75] text-ink-soft"
        >
          {block}
        </p>
      );
    });
}

const FALLBACK_IMAGE = "/brand/photos/session.jpg";

export function FeatureProgramDetail({
  program,
  related = [],
  resources = [],
  signedIn = false,
}: {
  program: FeatureProgram;
  related?: FeatureProgram[];
  resources?: ProgramResourceView[];
  signedIn?: boolean;
}) {
  const hero = program.heroImage || program.coverImage || FALLBACK_IMAGE;
  const cover = program.coverImage || program.heroImage || FALLBACK_IMAGE;

  return (
    <div className="bg-[#faf9f7] pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#e8e5df]">
        <div className="absolute inset-0">
          <Image
            src={hero}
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
                "radial-gradient(50% 80% at 85% 10%, rgba(212,160,23,0.28), transparent 60%)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:px-8 md:py-16">
          <Link
            href="/features"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[12.5px] font-medium text-white/85 backdrop-blur-sm transition hover:bg-white/15"
          >
            <ArrowLeft size={13.5} />
            All programs
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone="warn">
                  {program.eyebrow || "Mentoring program"}
                </StatusPill>
                {program.duration ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    <Clock3 size={11} className="text-honey" />
                    {program.duration}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
                {program.title}
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/75">
                {program.summary}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  href="/register?role=mentee"
                  className="btn-honey !h-11 !px-5 text-[13px]"
                >
                  {program.ctaLabel || "Start this track"}
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/mentors"
                  className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                  style={{ color: "#ffffff" }}
                >
                  Browse mentors
                </Link>
              </div>
            </div>

            <div className="relative hidden overflow-hidden rounded-[18px] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.35)] lg:block">
              <div className="relative aspect-[4/3]">
                <Image
                  src={cover}
                  alt={program.title}
                  fill
                  className="object-cover"
                  sizes="480px"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 md:px-8">
        {/* Highlights */}
        {program.highlights.length > 0 ? (
          <Tray delay={40}>
            <div className="mb-card grid gap-0 sm:grid-cols-3">
              {program.highlights.map((item, i) => (
                <div
                  key={item}
                  className="border-[#ece9e3] p-5 sm:border-r sm:last:border-r-0"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-2 text-[14px] font-medium leading-snug text-navy">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </Tray>
        ) : null}

        <ProgramResourceLibrary
          resources={resources}
          signedIn={signedIn}
          loginHref={`/login?next=/features/${program.slug}`}
        />

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Story body + image */}
          <Tray delay={70}>
            <article className="mb-card overflow-hidden">
              <div className="relative h-52 w-full bg-[#f2f0ec] sm:h-64">
                <Image
                  src={cover}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 640px"
                />
              </div>
              <div className="space-y-4 p-6 sm:p-8">{renderBody(program.body)}</div>
            </article>
          </Tray>

          <div className="space-y-6">
            {program.audience ? (
              <Tray delay={90}>
                <section className="mb-card p-5 sm:p-6">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                    <Users size={12} />
                    Who it&apos;s for
                  </p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                    {program.audience}
                  </p>
                </section>
              </Tray>
            ) : null}

            {program.outcomes.length > 0 ? (
              <Tray delay={110}>
                <section className="mb-card p-5 sm:p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                    What you walk away with
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {program.outcomes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13.5px] text-ink-soft"
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ed] text-success">
                          <Check size={11.5} strokeWidth={2.5} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Tray>
            ) : null}

            <Tray delay={130}>
              <div className="mb-hero-card px-6 py-7 sm:px-7">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                  <Award size={12} />
                  Ready to start
                </p>
                <h3 className="mt-2 font-display text-2xl text-white">
                  Book this track with a vetted mentor
                </h3>
                <p className="mt-2 text-[13px] text-white/70">
                  Create your mentee desk, pick a plan, and request a session
                  that matches this program.
                </p>
                <Link
                  href="/register?role=mentee"
                  className="btn-honey mt-5 inline-flex text-[13px]"
                >
                  {program.ctaLabel || "Start free"}
                  <ArrowRight size={14} />
                </Link>
              </div>
            </Tray>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="pt-2">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  More programs
                </p>
                <h2 className="mt-1 font-display text-2xl text-navy">
                  Keep exploring
                </h2>
              </div>
              <Link
                href="/features"
                className="text-[13px] font-semibold text-navy hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/features/${item.slug}`}
                  className="mb-tray group block p-1.5"
                >
                  <article className="mb-card overflow-hidden transition group-hover:shadow-[0_10px_28px_rgba(20,28,44,0.08)]">
                    <div className="relative h-32 bg-[#f2f0ec]">
                      <Image
                        src={
                          item.coverImage ||
                          item.heroImage ||
                          FALLBACK_IMAGE
                        }
                        alt=""
                        fill
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                        sizes="320px"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                        {item.duration || "Program"}
                      </p>
                      <h3 className="mt-1 font-display text-xl text-navy">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-[12.5px] text-ink-soft">
                        {item.summary}
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
