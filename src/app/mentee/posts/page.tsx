import Link from "next/link";
import { Suspense } from "react";
import { respondToJobInterest } from "@/app/interactions/actions";
import { updateMenteeJobStatus } from "@/app/mentee/actions";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
      technologies: true,
      attachments: true,
      interests: {
        where: { status: { in: ["PENDING", "ACCEPTED"] } },
        include: {
          mentor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              mentorProfile: { select: { designation: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["updated", "created"]} />
      </Suspense>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-navy">Current posts</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Help requests you’ve opened — review mentor interest and continue in
            chat.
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
                      post.duration,
                      ...post.technologies.map((t) => t.name),
                      ...post.industries.map((i) => i.name),
                      ...post.skills.map((s) => s.name),
                    ]
                      .filter(Boolean)
                      .join(" · ") || "General"}
                    {post.attachments.length
                      ? ` · ${post.attachments.length} file${post.attachments.length === 1 ? "" : "s"}`
                      : ""}
                  </p>
                  {post.attachments.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {post.attachments.map((file) => (
                        <li key={file.id}>
                          <a
                            href={file.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex rounded-full border border-[#e4e1db] bg-[#faf9f7] px-2.5 py-1 text-[11.5px] font-medium text-navy hover:border-navy/30"
                          >
                            {file.fileName}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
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

              {post.interests.length > 0 ? (
                <div className="mt-4 space-y-2 border-t border-line pt-4">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Mentor interest
                  </p>
                  {post.interests.map((interest) => (
                    <div
                      key={interest.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f7f8fa] px-3 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-navy">
                          {interest.mentor.firstName} {interest.mentor.lastName}
                          {interest.mentor.mentorProfile?.designation
                            ? ` · ${interest.mentor.mentorProfile.designation}`
                            : ""}
                        </p>
                        {interest.message ? (
                          <p className="mt-1 text-[13px] text-ink-soft">
                            {interest.message}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[11px] text-muted">
                          {interest.status}
                        </p>
                      </div>
                      {interest.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <form action={respondToJobInterest}>
                            <input type="hidden" name="interestId" value={interest.id} />
                            <input type="hidden" name="decision" value="accept" />
                            <button
                              type="submit"
                              className="rounded-md bg-navy px-3 py-1.5 text-[12px] font-semibold text-white"
                              style={{ color: "#ffffff" }}
                            >
                              Accept
                            </button>
                          </form>
                          <form action={respondToJobInterest}>
                            <input type="hidden" name="interestId" value={interest.id} />
                            <input type="hidden" name="decision" value="decline" />
                            <button
                              type="submit"
                              className="rounded-md border border-line px-3 py-1.5 text-[12px] font-semibold text-ink-soft"
                            >
                              Decline
                            </button>
                          </form>
                        </div>
                      ) : (
                        <Link
                          href="/mentee/messages"
                          className="text-[12px] font-semibold text-navy"
                        >
                          Open chat
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
