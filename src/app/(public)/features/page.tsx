import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Clock3 } from "lucide-react";
import { getLandingProgramsConfig } from "@/lib/landing/programs-settings";
import { prisma } from "@/lib/prisma";
import { StatusPill, Tray } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

const FALLBACK = "/brand/photos/session.jpg";

export default async function FeaturesPage() {
  const [programs, section] = await Promise.all([
    prisma.sessionProgram.findMany({ orderBy: { sortOrder: "asc" } }),
    getLandingProgramsConfig(),
  ]);

  return (
    <div className="bg-[#faf9f7]">
      <section className="hero-wash border-b border-[#e8e5df]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-16">
          <StatusPill tone="warn">{section.indexEyebrow}</StatusPill>
          <h1 className="mt-3 font-display text-4xl leading-[1.06] tracking-[-0.03em] text-navy md:text-5xl">
            {section.indexTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
            {section.indexSubtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-5 px-5 py-12 md:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((program, i) => {
            const image =
              program.coverImage || program.heroImage || FALLBACK;
            return (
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
                  <div className="relative h-44 w-full bg-[#f2f0ec]">
                    <Image
                      src={image}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 560px"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {program.eyebrow ? (
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-honey-deep">
                          {program.eyebrow}
                        </p>
                      ) : null}
                      <h2 className="mt-1 font-display text-[1.6rem] leading-tight text-navy">
                        {program.title}
                      </h2>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                        {program.summary}
                      </p>
                      {program.highlights.length > 0 ? (
                        <ul className="mt-3 space-y-1.5">
                          {program.highlights.slice(0, 2).map((h) => (
                            <li
                              key={h}
                              className="text-[12.5px] text-ink-soft before:mr-2 before:text-honey-deep before:content-['•']"
                            >
                              {h}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    <Link
                      href={`/features/${program.slug}`}
                      className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy hover:underline"
                    >
                      View program details
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              </div>
            );
          })}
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
