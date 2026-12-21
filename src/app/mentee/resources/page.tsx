import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock3, Award } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EmptyPanel, PageHeader, Panel, StatusPill } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function MenteeResourcesPage() {
  const [programs, posts] = await Promise.all([
    prisma.sessionProgram.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { resources: { where: { published: true } } } },
      },
    }),
    prisma.blogPost.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentee Workspace · Resources"
        title="Programs & Reading"
        subline="Structured session formats and curated editorial guides to keep momentum high between mentor calls."
        actions={
          <Link href="/mentee/mentors" className="btn-primary" style={{ color: "#ffffff" }}>
            Book a session
            <ArrowUpRight size={14} />
          </Link>
        }
      />

      <Panel
        title="Session programs"
        caption="Focused mentor-led tracks you can request on any booking."
        badge={<StatusPill tone="warn">{programs.length} tracks</StatusPill>}
        delay={50}
      >
        {programs.length === 0 ? (
          <EmptyPanel
            icon={Award}
            title="No programs published yet"
            description="Check back shortly as new coaching tracks are added."
          />
        ) : (
          <div className="grid divide-y divide-[#ece9e3] md:grid-cols-2 md:divide-y-0">
            {programs.map((program) => (
              <article
                key={program.id}
                className="group flex flex-col justify-between border-[#ece9e3] p-5 transition hover:bg-[#faf9f7] md:border-b md:odd:border-r"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">
                      <Clock3 size={11} className="text-muted" />
                      {program.duration || "Structured session"}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-navy">
                    {program.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                    {program.summary}
                  </p>
                  {program._count.resources > 0 ? (
                    <p className="mt-2 text-[12px] font-semibold text-honey-deep">
                      {program._count.resources} recording{program._count.resources === 1 ? "" : "s"} & resource{program._count.resources === 1 ? "" : "s"}
                    </p>
                  ) : null}
                </div>
                <Link
                  href={`/features/${program.slug}${program._count.resources > 0 ? "#resources" : ""}`}
                  className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy group-hover:underline"
                >
                  {program._count.resources > 0 ? "Open recordings & resources" : "Explore track"}
                  <ArrowUpRight size={13} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="From the Mentorbees journal"
        caption="Practical playbooks written by practising mentors."
        footerLabel="Browse all articles"
        footerHref="/blog"
        delay={110}
      >
        {posts.length === 0 ? (
          <EmptyPanel
            icon={BookOpen}
            title="No articles yet"
            description="New playbooks and interview breakdowns will appear here."
          />
        ) : (
          <div className="grid divide-y divide-[#ece9e3] md:grid-cols-2 md:divide-y-0">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between border-[#ece9e3] p-5 transition hover:bg-[#faf9f7] md:border-b md:odd:border-r"
              >
                <div>
                  <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-navy group-hover:text-honey-deep">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
                    {post.excerpt}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft group-hover:text-navy">
                  Read article
                  <ArrowUpRight size={12.5} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
