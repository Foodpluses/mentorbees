import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateMenteeJobStatus } from "@/app/mentee/actions";

export const dynamic = "force-dynamic";

function statusClass(status: string) {
  if (status === "OPEN") return "admin-badge admin-badge-success";
  if (status === "IN_PROGRESS") return "admin-badge admin-badge-warn";
  return "admin-badge admin-badge-neutral";
}

export default async function MenteePostsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const posts = await prisma.jobPost.findMany({
    where: {
      postedById: session.user.id,
      status: { in: ["OPEN", "IN_PROGRESS"] },
    },
    include: {
      industries: true,
      skills: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-navy">Current posts</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Help requests you have open with the Mentorbees community.
          </p>
        </div>
        <Link
          href="/mentee/posts/new"
          className="inline-flex h-10 items-center justify-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Post a job
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-white p-8 text-center">
          <p className="text-sm text-ink-soft">No open posts yet.</p>
          <Link
            href="/mentee/posts/new"
            className="mt-4 inline-flex text-[13px] font-semibold text-navy"
          >
            Create your first request
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-line bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-navy">{post.title}</h2>
                    <span className={statusClass(post.status)}>{post.status}</span>
                  </div>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">
                    {post.description}
                  </p>
                  <p className="mt-3 text-[12px] text-muted">
                    {[
                      ...post.industries.map((i) => i.name),
                      ...post.skills.map((s) => s.name),
                    ].join(" · ") || "General"}
                  </p>
                </div>
                <form action={updateMenteeJobStatus} className="flex gap-2">
                  <input type="hidden" name="id" value={post.id} />
                  <input type="hidden" name="status" value="CLOSED" />
                  <button
                    type="submit"
                    className="rounded-md border border-line px-3 py-2 text-[12px] font-semibold text-ink-soft hover:bg-[#f4f6f8]"
                  >
                    Mark closed
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
