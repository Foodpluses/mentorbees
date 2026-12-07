import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
      <div>
        <h1 className="font-display text-3xl text-navy">Archive</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Closed help requests you can revisit later.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-8 text-sm text-ink-soft">
          Nothing archived yet.{" "}
          <Link href="/mentee/posts" className="font-semibold text-navy">
            View current posts
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-line bg-white p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold text-navy">{post.title}</h2>
                <span className="admin-badge admin-badge-neutral">CLOSED</span>
              </div>
              <p className="mt-2 text-sm text-ink-soft">{post.description}</p>
              <p className="mt-3 text-[12px] text-muted">
                Closed{" "}
                {post.updatedAt.toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
