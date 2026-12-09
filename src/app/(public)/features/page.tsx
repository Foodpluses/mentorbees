import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, Award } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatusPill, Tray } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function FeaturesPage() {
  const programs = await prisma.sessionProgram.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-[#faf9f7]">
      <section className="hero-wash border-b border-[#e8e5df]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <StatusPill tone="warn">Curated Coaching Tracks</StatusPill>
          <h1 className="mt-3 font-display text-4xl leading-[1.06] tracking-[-0.03em] text-navy md:text-5xl">
            Mentoring programs
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            Interview practice, live project rehearsals, technical assessments,
            and application support — structured for measurable outcomes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-5 px-5 py-12 md:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((program, i) => (
            <div
              key={program.id}
              id={program.slug}
              className="mb-tray mb-in scroll-mt-28 flex flex-col"
              style={{ ["--mb-delay" as string]: `${i * 50}ms` }}
            >
              <div className="flex items-center justify-between px-3.5 pt-2 pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted tabular-nums">
                  Track {String(i + 1).padStart(2, "0")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                  <Clock3 size={11} className="text-honey-deep" />
                  {program.duration || "Flexible"}
                </span>
              </div>
              <article className="mb-card flex flex-1 flex-col overflow-hidden">
                <div className="relative h-40 w-full bg-[#f2f0ec]">
                  <Image
                    src="/brand/photos/session-2.jpg"
                    alt=""
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 560px"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-[1.6rem] leading-tight text-navy">
                      {program.title}
                    </h2>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                      {program.summary}
                    </p>
                  </div>
                  <Link
                    href="/register?role=mentee"
                    className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy hover:underline"
                  >
                    Start this track
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </article>
            </div>
          ))}
        </div>

        <Tray delay={140}>
          <div className="mb-hero-card px-7 py-9 sm:px-9">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
              <Award size={12} />
              Get started
            </p>
            <h3 className="mt-2 font-display text-3xl text-white sm:text-4xl">
              Ready when you are
            </h3>
            <p className="mt-2 max-w-xl text-[14px] text-white/70">
              Connect with vetted mentors who genuinely enjoy helping people
              grow interview-ready and job-ready.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/register?role=mentee" className="btn-honey">
                I need a mentor
              </Link>
              <Link
                href="/register?role=mentor"
                className="inline-flex h-10 items-center rounded-full border border-white/20 bg-white/10 px-5 text-[13px] font-semibold text-white transition hover:bg-white/15"
                style={{ color: "#ffffff" }}
              >
                Become a mentor
              </Link>
            </div>
          </div>
        </Tray>
      </section>
    </div>
  );
}
