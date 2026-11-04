import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";
import { HeroVisual } from "@/components/marketing/HeroVisual";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [mentors, programs, posts, plans] = await Promise.all([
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
    prisma.plan.findMany({ orderBy: { sortOrder: "asc" }, take: 4 }),
  ]);

  const featureBlocks = await prisma.sessionProgram.findMany({
    orderBy: { sortOrder: "asc" },
    take: 6,
  });

  return (
    <div className="bg-white">
      <section className="relative min-h-[72vh] overflow-hidden sm:min-h-[78vh] md:min-h-[88vh]">
        <HeroVisual />
        <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-6xl items-end px-4 py-14 sm:items-center sm:px-5 sm:py-20 md:min-h-[88vh] md:px-8 md:py-28">
          <div className="fade-up w-full max-w-xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-soft backdrop-blur-sm sm:mb-5 sm:text-[11px]">
              <Sparkles size={13} className="text-honey-deep" />
              Mentorship, refined
            </p>
            <h1 className="font-display text-[2.35rem] leading-[1.08] text-navy sm:text-[2.9rem] sm:leading-[1.06] md:text-6xl lg:text-7xl">
              Achieve your goals.
              <span className="block text-honey-deep">With the right mentor.</span>
            </h1>
            <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-ink-soft sm:mt-5 sm:text-[1.05rem]">
              Vetted mentors for interviews, live projects, and career moves —
              without the noise.
            </p>
            <div className="mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap">
              <Link href="/register?role=mentee" className="btn-primary sm:w-auto">
                Start free
              </Link>
              <Link
                href="/mentors"
                className="btn-secondary bg-white/80 backdrop-blur-sm sm:w-auto"
              >
                View mentors
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:gap-10 sm:px-5 md:grid-cols-[1.1fr_0.9fr] md:px-8">
          <div>
            <h2 className="font-display text-3xl text-navy sm:text-4xl md:text-5xl">
              Find Your Mentor
            </h2>
            <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft">
              Get help from vetted mentors who can improve your skills across all
              aspects of your career. Chat, ask questions, discuss issues, or
              kick the tyres on something new you want to learn.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
              Over 1,000 people have already discovered the power of a personal
              mentor. Isn’t it time you did, too?
            </p>
            <Link href="/mentors" className="btn-primary mt-8">
              View mentors
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-[1.5rem] border border-line bg-[#fafbfc] p-6">
              <p className="font-display text-4xl text-navy">300+</p>
              <p className="mt-2 text-sm text-ink-soft">
                Mentors with in-demand industry skills ready to help.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-line bg-[#fafbfc] p-6">
              <p className="font-display text-4xl text-navy">1,000+</p>
              <p className="mt-2 text-sm text-ink-soft">
                People already growing with personal mentors.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl text-navy sm:text-4xl md:text-5xl">
            What you get
          </h2>
          <p className="mt-3 text-ink-soft">
            Focused sessions designed for real interviews and real work.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featureBlocks.map((item, index) => {
            const sessionPhotos = [
              "/brand/photos/session.jpg",
              "/brand/photos/session-2.jpg",
              "/brand/photos/session-3.jpg",
            ];
            return (
              <article
                key={item.id}
                className="card-quiet overflow-hidden rounded-[1.5rem]"
              >
                {index < 3 && (
                  <div className="relative h-40 w-full overflow-hidden bg-[#fafbfc]">
                    <Image
                      src={sessionPhotos[index]}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                )}
                <div className="p-6">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                    {item.duration}
                  </p>
                  <h3 className="mt-2 font-display text-[1.65rem] leading-tight text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {item.summary}
                  </p>
                  <Link
                    href={`/features#${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-navy"
                  >
                    Details <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line bg-[#fafbfc] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
            <div>
              <h2 className="font-display text-3xl text-navy sm:text-4xl">Our Mentors</h2>
              <p className="mt-2 text-ink-soft">Practitioners, carefully vetted.</p>
            </div>
            <Link href="/mentors" className="text-sm font-medium text-navy">
              See all
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {mentors.map((mentor) => (
              <article
                key={mentor.id}
                className="card-quiet rounded-[1.5rem] p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eef1f5] text-sm font-semibold text-navy">
                    {initials(mentor.user.firstName, mentor.user.lastName)}
                  </div>
                  <div>
                    <h3 className="font-medium text-navy">
                      {mentor.user.firstName} {mentor.user.lastName.charAt(0)}
                    </h3>
                    <p className="text-sm text-muted">{mentor.designation}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-ink-soft">
                  {mentor.user.townCity}
                  {mentor.user.country ? `, ${mentor.user.country}` : ""} ·{" "}
                  {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr
                </p>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {mentor.bio}
                </p>
                <p className="mt-3 text-xs text-ink-soft">
                  <span className="font-semibold text-navy">Skills:</span>{" "}
                  {mentor.skills.map((s) => s.name).join(", ") || "—"}
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  <span className="font-semibold text-navy">Technologies:</span>{" "}
                  {mentor.technologies.map((t) => t.name).join(", ") || "—"}
                </p>
                <Link
                  href={`/mentors/${mentor.id}`}
                  className="btn-secondary mt-5 w-full text-sm"
                >
                  More info
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl text-navy">Current Job Posts</h2>
            <p className="mt-2 text-ink-soft">
              Open help requests from mentees across the community.
            </p>
          </div>
          <Link href="/posts" className="text-sm font-medium text-navy">
            See all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="card-quiet flex flex-col rounded-[1.5rem] p-6">
              <h3 className="font-display text-2xl text-navy line-clamp-2">
                {post.title}
              </h3>
              <p className="mt-2 text-xs text-muted">
                Posted by {post.postedBy.firstName} {post.postedBy.lastName.charAt(0)} ·{" "}
                {post.createdAt.toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">
                {post.description}
              </p>
              <p className="mt-4 text-xs text-ink-soft">
                <span className="font-semibold text-navy">Industry:</span>{" "}
                {post.industries.map((i) => i.name).join(", ") || "—"}
              </p>
              <Link
                href="/posts"
                className="btn-secondary mt-5 w-full text-sm"
              >
                View job
              </Link>
            </article>
          ))}
          {posts.length === 0 && (
            <p className="text-sm text-ink-soft md:col-span-3">
              No open posts yet. Check back soon.
            </p>
          )}
        </div>
      </section>

      <section className="bg-navy py-20 text-white">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 className="font-display text-4xl">Featured Sessions</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {programs.map((program) => {
              const featuredLabels: Record<string, string> = {
                "interview-qa": "Mentoring Session",
                "live-project-demo": "Impacted Session",
                "assessment-prep": "Pre Interview Session",
              };
              return (
                <article
                  key={program.id}
                  className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6"
                >
                  <h3 className="font-display text-2xl">
                    {featuredLabels[program.slug] || program.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/70">
                    {program.summary}
                  </p>
                  <Link
                    href={`/features#${program.slug}`}
                    className="mt-5 inline-flex text-sm font-medium text-honey"
                  >
                    Learn more
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-line bg-white shadow-[var(--shadow-soft)]">
          <div className="relative h-44 w-full bg-[#fafbfc] md:h-52">
            <Image
              src="/brand/photos/pricing.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1152px"
            />
          </div>
          <div className="px-6 py-10 md:px-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-4xl text-navy">
                  Join the Mentorbees Community, It&apos;s Free!
                </h2>
                <p className="mt-3 max-w-lg text-ink-soft">
                  Enjoy the peace of mind that advice is always only one Zoom
                  call away.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/register?role=mentee" className="btn-primary">
                  I need a mentor
                </Link>
                <Link href="/register?role=mentor" className="btn-secondary">
                  Become a mentor
                </Link>
              </div>
            </div>
            <div className="mt-10 grid gap-3 md:grid-cols-4">
              {plans.map((plan) => (
                <Link
                  key={plan.id}
                  href={`/pricing`}
                  className="rounded-lg border border-line bg-white px-4 py-4 transition hover:border-navy/20 hover:shadow-[0_8px_24px_rgba(12,20,34,0.04)]"
                >
                  <p className="text-[12px] font-semibold tracking-[0.04em] text-muted">
                    {plan.name}
                  </p>
                  <p className="mt-2 font-display text-2xl tracking-[-0.02em] text-navy">
                    {plan.isFree
                      ? "Free"
                      : formatMoney(Number(plan.monthlyPrice))}
                  </p>
                  <p className="mt-1 text-[12px] text-muted">
                    {plan.isFree ? "7-day trial" : "per month"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
