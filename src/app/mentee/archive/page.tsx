import Link from "next/link";
import { Archive, ArrowUpRight, PlusCircle } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EmptyPanel, PageHeader, Panel, StatusPill } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function MenteeArchivePage() {
  const session = await auth();
  if (!session?.user) return null;

  const posts = await prisma.jobPost.findMany({
    where: { postedById: session.user.id, status: "CLOSED" },
    include: { industries: true, skills: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentee Workspace · Archive"
        title="Archived Requests"
        subline="Completed and closed help requests kept for reference whenever you revisit past prep."
        actions={
          <>
            <Link href="/mentee/posts" className="btn-secondary">
              Current posts
            </Link>
            <Link
              href="/mentee/posts/new"
              className="btn-primary"
              style={{ color: "#ffffff" }}
            >
              <PlusCircle size={14} />
              New request
            </Link>
          </>
        }
      />

      <Panel
        title="Closed posts"
        caption="Read-only record of previous mentor asks."
        badge={<StatusPill tone="neutral">{posts.length}</StatusPill>}
        delay={50}
      >
        {posts.length === 0 ? (
          <EmptyPanel
            icon={Archive}
            title="Nothing archived yet"
            description="When you close a help request, it moves here so your active feed stays focused."
            action={
              <Link href="/mentee/posts" className="btn-secondary text-[12.5px]">
                View current posts
                <ArrowUpRight size={13} />
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-[#ece9e3]">
            {posts.map((post) => (
              <li
                key={post.id}
                className="p-4 transition hover:bg-[#faf9f7] sm:px-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14.5px] font-semibold text-navy">
                      {post.title}
                    </h3>
                    <StatusPill tone="neutral">Closed</StatusPill>
                  </div>
                  <span className="text-[12px] text-muted tabular-nums">
                    Closed{" "}
                    {post.updatedAt.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                  {post.description}
                </p>
                {post.skills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.skills.map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
