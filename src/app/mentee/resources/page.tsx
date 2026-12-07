import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MenteeResourcesPage() {
  const [programs, posts] = await Promise.all([
    prisma.sessionProgram.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-navy">Resources</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Session programs and reading to keep your prep moving between meetings.
        </p>
      </div>

      <section className="grid gap-3 md:grid-cols-2">
        {programs.map((program) => (
          <article
            key={program.id}
            className="rounded-xl border border-line bg-white p-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {program.duration || "Program"}
            </p>
            <h2 className="mt-2 font-semibold text-navy">{program.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {program.summary}
            </p>
            <Link
              href={`/features#${program.slug}`}
              className="mt-4 inline-flex text-[13px] font-semibold text-navy"
            >
              Learn more
            </Link>
          </article>
        ))}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-navy">From the blog</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="rounded-xl border border-line bg-white p-5 transition hover:border-navy/20"
            >
              <h3 className="font-semibold text-navy">{post.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{post.excerpt}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
