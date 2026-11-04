import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FeaturesPage() {
  const programs = await prisma.sessionProgram.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-white">
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            Mentoring programs
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Interview practice, live projects, assessments, and application support —
            clear and focused.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-5 px-5 py-14 md:px-8">
        {programs.map((program) => (
          <article
            key={program.id}
            id={program.slug}
            className="card-quiet scroll-mt-28 overflow-hidden rounded-[1.5rem]"
          >
            <div className="grid md:grid-cols-[220px_1fr]">
              <div className="relative min-h-40 bg-[#fafbfc]">
                <Image
                  src="/brand/photos/session-2.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="220px"
                />
              </div>
              <div className="p-7">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                  {program.duration}
                </p>
                <h2 className="mt-2 font-display text-3xl text-navy">
                  {program.title}
                </h2>
                <p className="mt-3 max-w-2xl text-ink-soft leading-relaxed">
                  {program.summary}
                </p>
              </div>
            </div>
          </article>
        ))}
        <div className="rounded-[1.5rem] bg-navy px-8 py-10 text-white">
          <h3 className="font-display text-3xl">Ready when you are</h3>
          <p className="mt-2 text-white/70">
            Connect with mentors who enjoy helping people grow.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register?role=mentee" className="btn-honey">
              I need a mentor
            </Link>
            <Link
              href="/register?role=mentor"
              className="rounded-full border border-white/20 px-5 py-3 text-sm font-medium"
            >
              Become a mentor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
