import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock3,
  MapPin,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";
import { StatusPill, Tray } from "@/components/ui/Surface";
import {
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/landing/LandingMotion";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { getLandingHeroConfig } from "@/lib/landing/hero-settings";
import { getLandingProgramsConfig } from "@/lib/landing/programs-settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    mentors,
    programs,
    posts,
    plans,
    featureBlocks,
    heroConfig,
    programsSection,
  ] = await Promise.all([
    prisma.mentorProfile.findMany({
      where: { isApproved: true },
      include: {
        user: true,
        skills: true,
        technologies: true,
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.sessionProgram.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.jobPost.findMany({
      include: {
        postedBy: true,
        industries: true,
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 4,
    }),
    prisma.sessionProgram.findMany({
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    getLandingHeroConfig(),
    getLandingProgramsConfig(),
  ]);

  const sessionPhotos = [
    "/brand/photos/session.jpg",
    "/brand/photos/session-2.jpg",
    "/brand/photos/session-3.jpg",
  ];

  const featuredLabels: Record<string, string> = {
    "interview-qa": "Mentoring Session",
    "live-project-demo": "Impacted Session",
    "assessment-prep": "Pre Interview Session",
  };

  return (
    <div className="relative overflow-x-clip bg-[#faf9f7]">
      <ScrollProgressBar />

      {/* FULL-SCREEN ROTATING HERO STAGE */}
      <HeroShowcase config={heroConfig} />

      {/* Architectural outer frame with subtle hatched side rails on wide screens */}
      <div className="relative mx-auto max-w-[1440px]">
        <div
          aria-hidden
          className="mb-landing-rail pointer-events-none fixed inset-y-0 left-0 hidden w-9 border-r border-[#e8e5df]/70 2xl:block"
        />
        <div
          aria-hidden
          className="mb-landing-rail pointer-events-none fixed inset-y-0 right-0 hidden w-9 border-l border-[#e8e5df]/70 2xl:block"
        />

        {/* FIND YOUR MENTOR */}
        <section className="relative z-10 border-y border-[#e8e5df] bg-white py-14 sm:py-18">
          <ScrollReveal className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-5 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:px-8">
            <div>
              <StatusPill tone="warn">Personal Mentorship</StatusPill>
              <h2 className="mt-3 font-display text-3xl leading-[1.08] tracking-[-0.03em] text-navy sm:text-4xl md:text-[2.85rem]">
                Find Your Mentor
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                Get help from vetted mentors who can improve your skills across
                all aspects of your career. Chat, ask questions, discuss issues,
                or kick the tyres on something new you want to learn.
              </p>
              <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-muted">
                Over 1,000 people have already discovered the power of a
                personal mentor. Isn’t it time you did, too?
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/mentors"
                  className="btn-primary text-[13px]"
                  style={{ color: "#ffffff" }}
                >
                  View mentors
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  href="/register?role=mentor"
                  className="btn-secondary text-[13px]"
                >
                  Become a mentor
                </Link>
              </div>
            </div>

            <Tray>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <div className="mb-card p-5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#fbf5e4] text-honey-deep">
                    <Users size={15} />
                  </span>
                  <p className="mt-4 font-display text-4xl leading-none text-navy tabular-nums">
                    300+
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    Mentors with in-demand industry skills ready to help.
                  </p>
                </div>
                <div className="mb-card p-5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#e6f4ed] text-success">
                    <Award size={15} />
                  </span>
                  <p className="mt-4 font-display text-4xl leading-none text-navy tabular-nums">
                    1,000+
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    People already growing with personal mentors.
                  </p>
                </div>
              </div>
            </Tray>
          </ScrollReveal>
        </section>

        {/* WHAT YOU GET */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-18 md:px-8">
          <ScrollReveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {programsSection.eyebrow}
              </p>
              <h2 className="mt-1 font-display text-3xl leading-[1.08] tracking-[-0.03em] text-navy sm:text-4xl">
                {programsSection.title}
              </h2>
              <p className="mt-2 max-w-xl text-[14px] text-ink-soft">
                {programsSection.subtitle}
              </p>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
            >
              {programsSection.ctaLabel}
              <ArrowUpRight size={13.5} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureBlocks.map((item, index) => {
              const image =
                item.coverImage ||
                item.heroImage ||
                sessionPhotos[index % sessionPhotos.length];
              return (
              <div key={item.id} className="mb-tray flex flex-col">
                <div className="flex items-center justify-between px-3 pt-1.5 pb-1.5">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted tabular-nums">
                    Track {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-navy">
                    <Clock3 size={10.5} className="text-honey-deep" />
                    {item.duration || "Session"}
                  </span>
                </div>
                <article className="mb-card flex flex-1 flex-col overflow-hidden">
                  <div className="relative h-36 w-full overflow-hidden bg-[#f2f0ec]">
                    <Image
                      src={image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {item.eyebrow ? (
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-honey-deep">
                          {item.eyebrow}
                        </p>
                      ) : null}
                      <h3 className="mt-0.5 font-display text-[1.45rem] leading-tight text-navy">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                        {item.summary}
                      </p>
                    </div>
                    <Link
                      href={`/features/${item.slug}`}
                      className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy hover:underline"
                    >
                      Details
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              </div>
            );
            })}
          </div>
          </ScrollReveal>
        </section>

        {/* OUR MENTORS */}
        <section className="border-y border-[#e8e5df] bg-white py-14 sm:py-18">
          <ScrollReveal className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Vetted Network
                </p>
                <h2 className="mt-1 font-display text-3xl leading-[1.08] tracking-[-0.03em] text-navy sm:text-4xl">
                  Our Mentors
                </h2>
                <p className="mt-1.5 text-[14px] text-ink-soft">
                  Practitioners, carefully vetted.
                </p>
              </div>
              <Link
                href="/mentors"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
              >
                See all mentors
                <ArrowUpRight size={13.5} />
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {mentors.map((mentor) => (
                <div key={mentor.id} className="mb-tray flex flex-col">
                  <article className="mb-card flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#141c2c] text-[12px] font-semibold text-white">
                            {initials(mentor.user.firstName, mentor.user.lastName)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate text-[14.5px] font-semibold text-navy">
                              {mentor.user.firstName}{" "}
                              {mentor.user.lastName.charAt(0)}.
                            </h3>
                            <p className="truncate text-[12px] text-muted">
                              {mentor.designation || "Mentor"}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#fbf5e4] px-2.5 py-0.5 text-[11.5px] font-semibold text-honey-deep tabular-nums">
                          {formatMoney(
                            Number(mentor.hourlyRate),
                            mentor.rateCurrency,
                          )}
                          /hr
                        </span>
                      </div>

                      {mentor.user.townCity || mentor.user.country ? (
                        <p className="mt-3 inline-flex items-center gap-1 text-[12px] text-muted">
                          <MapPin size={12} />
                          {[mentor.user.townCity, mentor.user.country]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      ) : null}

                      <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
                        {mentor.bio}
                      </p>

                      {mentor.skills.length > 0 ? (
                        <div className="mt-3.5 flex flex-wrap gap-1">
                          {mentor.skills.slice(0, 4).map((s) => (
                            <span
                              key={s.id}
                              className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                            >
                              {s.name}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {mentor.technologies.length > 0 ? (
                        <p className="mt-2.5 truncate text-[11.5px] text-muted">
                          <span className="font-semibold text-navy">Tech:</span>{" "}
                          {mentor.technologies.map((t) => t.name).join(" · ")}
                        </p>
                      ) : null}
                    </div>

                    <Link
                      href={`/mentors/${mentor.id}`}
                      className="btn-secondary mt-5 w-full !py-2 text-[12.5px]"
                    >
                      More info
                      <ArrowUpRight size={13} />
                    </Link>
                  </article>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* CURRENT JOB POSTS */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-18 md:px-8">
          <ScrollReveal>
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Community Requests
              </p>
              <h2 className="mt-1 font-display text-3xl leading-[1.08] tracking-[-0.03em] text-navy sm:text-4xl">
                Current Job Posts
              </h2>
              <p className="mt-1.5 text-[14px] text-ink-soft">
                Open help requests from mentees across the community.
              </p>
            </div>
            <Link
              href="/posts"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
            >
              See all posts
              <ArrowUpRight size={13.5} />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((post) => (
              <div key={post.id} className="mb-tray flex flex-col">
                <article className="mb-card flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted">
                        <Briefcase size={12} />
                        {post.postedBy.firstName}{" "}
                        {post.postedBy.lastName.charAt(0)}.
                      </span>
                      <span className="text-[11.5px] text-muted tabular-nums">
                        {post.createdAt.toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="mt-2.5 line-clamp-2 font-display text-[1.45rem] leading-tight text-navy">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink-soft">
                      {post.description}
                    </p>
                    {post.industries.length > 0 ? (
                      <div className="mt-3.5 flex flex-wrap gap-1">
                        {post.industries.slice(0, 3).map((ind) => (
                          <span
                            key={ind.id}
                            className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                          >
                            {ind.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <Link
                    href="/posts"
                    className="btn-secondary mt-5 w-full !py-2 text-[12.5px]"
                  >
                    View job
                    <ArrowUpRight size={13} />
                  </Link>
                </article>
              </div>
            ))}
            {posts.length === 0 ? (
              <p className="text-[13.5px] text-ink-soft md:col-span-3">
                No open posts yet. Check back soon.
              </p>
            ) : null}
          </div>
          </ScrollReveal>
        </section>

        {/* FEATURED SESSIONS */}
        <section className="px-3 pb-14 sm:px-5 md:px-8">
          <ScrollReveal direction="scale" className="mx-auto max-w-6xl">
            <Tray>
              <div className="mb-hero-card px-6 py-10 sm:px-10 sm:py-12">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                      <Award size={12} />
                      Signature Formats
                    </p>
                    <h2 className="mt-1.5 font-display text-3xl text-white sm:text-4xl">
                      Featured Sessions
                    </h2>
                  </div>
                  <Link
                    href="/features"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-white/80 hover:text-white"
                  >
                    All session tracks
                    <ArrowUpRight size={13.5} />
                  </Link>
                </div>

                <div className="mt-7 grid gap-4 md:grid-cols-3">
                  {programs.map((program, idx) => (
                    <article
                      key={program.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-sm transition hover:border-white/25 hover:bg-white/[0.09]"
                    >
                      <div>
                        <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-honey tabular-nums">
                          0{idx + 1} · {program.duration || "Live"}
                        </span>
                        <h3 className="mt-2 font-display text-[1.5rem] leading-tight text-white">
                          {featuredLabels[program.slug] || program.title}
                        </h3>
                        <p className="mt-2.5 text-[13px] leading-relaxed text-white/70">
                          {program.summary}
                        </p>
                      </div>
                      <Link
                        href={`/features/${program.slug}`}
                        className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-honey hover:underline"
                      >
                        Learn more
                        <ArrowUpRight size={13} />
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            </Tray>
          </ScrollReveal>
        </section>

        {/* JOIN COMMUNITY & PLANS BAND */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-5 sm:pb-20 md:px-8">
          <ScrollReveal>
          <Tray>
            <div className="mb-card overflow-hidden">
              <div className="relative h-40 w-full bg-[#141c2c] sm:h-48">
                <Image
                  src="/brand/photos/pricing.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 1152px"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(11,17,29,0.18) 0%, rgba(11,17,29,0.65) 100%)",
                  }}
                />
                <span className="absolute bottom-4 left-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:left-8">
                  <span className="size-1.5 rounded-full bg-honey" />
                  Free 7-day trial available
                </span>
              </div>

              <div className="p-6 sm:p-8 md:p-10">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="font-display text-3xl leading-tight text-navy sm:text-4xl">
                      Join the Mentorbees Community, It&apos;s Free!
                    </h2>
                    <p className="mt-2 max-w-lg text-[14.5px] text-ink-soft">
                      Enjoy the peace of mind that advice is always only one
                      Zoom call away.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      href="/register?role=mentee"
                      className="btn-primary text-[13px]"
                      style={{ color: "#ffffff" }}
                    >
                      I need a mentor
                    </Link>
                    <Link
                      href="/register?role=mentor"
                      className="btn-secondary text-[13px]"
                    >
                      Become a mentor
                    </Link>
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {plans.map((plan) => (
                    <Link
                      key={plan.id}
                      href="/pricing"
                      className="group rounded-2xl border border-[#ece9e3] bg-[#faf9f7] p-4 transition hover:-translate-y-0.5 hover:border-navy/25 hover:bg-white hover:shadow-[0_10px_24px_-12px_rgba(12,18,30,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[12px] font-semibold text-navy">
                          {plan.name}
                        </p>
                        {plan.badgeLabel ? (
                          <span className="rounded-full bg-[#fbf5e4] px-2 py-0.5 text-[10px] font-semibold text-honey-deep">
                            {plan.badgeLabel}
                          </span>
                        ) : (
                          <ArrowUpRight
                            size={13}
                            className="text-muted/60 transition group-hover:text-navy"
                          />
                        )}
                      </div>
                      <p className="mt-2.5 font-display text-3xl leading-none tracking-[-0.02em] text-navy tabular-nums">
                        {plan.isFree
                          ? "Free"
                          : formatMoney(Number(plan.monthlyPrice))}
                      </p>
                      <p className="mt-1.5 text-[11.5px] text-muted">
                        {plan.isFree ? "7-day trial" : "per month"}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Tray>
          </ScrollReveal>
        </section>
      </div>
    </div>
  );
}
