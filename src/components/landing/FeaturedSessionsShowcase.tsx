import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";

type FeaturedProgram = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  duration: string | null;
  eyebrow: string | null;
  coverImage: string | null;
  heroImage: string | null;
};

const FALLBACKS = [
  "/brand/photos/session.jpg",
  "/brand/photos/session-2.jpg",
  "/brand/photos/session-3.jpg",
];

export function FeaturedSessionsShowcase({
  programs,
}: {
  programs: FeaturedProgram[];
}) {
  if (programs.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-5 sm:pb-16 md:px-8">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex min-h-[1.75rem] items-center gap-2 rounded-sm bg-[#eceae5] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-navy">
            <span
              className="relative h-[10px] w-[10px] rounded-full border border-navy after:absolute after:inset-[2px] after:rounded-full after:bg-honey"
              aria-hidden
            />
            Signature Formats
          </p>
          <h2 className="mt-2.5 font-display text-3xl leading-[1.06] tracking-[-0.03em] text-navy sm:text-4xl">
            Featured Sessions
          </h2>
          <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-soft">
            Three flagship tracks mentees book most — interview practice, live
            project demos, and assessment prep.
          </p>
        </div>
        <Link
          href="/features"
          className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#e4e1db] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-navy transition hover:border-navy/30 sm:self-auto"
        >
          All session tracks
          <ArrowUpRight size={13.5} />
        </Link>
      </div>

      <div className="mb-tray p-1.5">
        <div className="grid gap-1.5 md:grid-cols-3">
          {programs.map((program, idx) => {
            const image =
              program.coverImage ||
              program.heroImage ||
              FALLBACKS[idx % FALLBACKS.length];
            return (
              <Link
                key={program.id}
                href={`/features/${program.slug}`}
                className="group relative block min-h-[22rem] overflow-hidden rounded-[14px] bg-[#141c2c] outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 sm:min-h-[24rem]"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  className="object-cover opacity-80 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:opacity-100"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-[#0d1422] via-[#0d1422]/55 to-[#0d1422]/10 transition duration-500 group-hover:via-[#0d1422]/45"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(60% 50% at 80% 0%, rgba(212,160,23,0.22), transparent 70%)",
                  }}
                />

                {/* Corner handles — reference craft */}
                <span
                  aria-hidden
                  className="absolute left-3 top-3 h-2 w-2 bg-white/90 opacity-0 transition duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="absolute right-3 top-3 h-2 w-2 bg-white/90 opacity-0 transition duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 left-3 h-2 w-2 bg-white/90 opacity-0 transition duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 right-3 h-2 w-2 bg-white/90 opacity-0 transition duration-300 group-hover:opacity-100"
                />

                <div className="relative z-10 flex h-full min-h-[22rem] flex-col justify-between p-5 sm:min-h-[24rem] sm:p-6">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/75 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                      {program.eyebrow ? ` · ${program.eyebrow}` : ""}
                    </span>
                    {program.duration ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-sm">
                        <Clock3 size={11} className="text-honey" />
                        {program.duration}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <h3 className="font-display text-[1.65rem] leading-[1.12] tracking-[-0.02em] text-white sm:text-[1.8rem]">
                      {program.title}
                    </h3>
                    <p className="mt-2.5 max-w-[28ch] text-[13px] leading-relaxed text-white/75 transition duration-300 group-hover:text-white/90">
                      {program.summary}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-honey transition group-hover:gap-1.5">
                      Learn more
                      <ArrowUpRight size={13.5} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
