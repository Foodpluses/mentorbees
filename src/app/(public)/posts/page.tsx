import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JobBoard } from "@/components/jobs/JobBoard";
import { StatusPill } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { loadJobBoard } from "@/lib/jobs/board";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const posts = await loadJobBoard(session?.user?.id);

  let viewer: "mentor" | "mentee" | "guest" | "member" = "guest";
  if (session?.user) {
    const mentor = await prisma.mentorProfile.findUnique({
      where: { userId: session.user.id },
      select: { isApproved: true },
    });
    viewer = mentor?.isApproved ? "mentor" : session.user.role === "MENTEE" ? "mentee" : "member";
  }

  const openCount = posts.filter((p) => p.status === "OPEN").length;

  return (
    <div className="min-h-screen bg-[#faf9f7] pb-20">
      <section className="border-b border-[#e8e5df] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <StatusPill tone="warn">{openCount} open request{openCount === 1 ? "" : "s"}</StatusPill>
              <h1 className="mt-3 font-display text-4xl leading-[1.06] tracking-[-0.03em] text-navy md:text-5xl">
                Posted jobs
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                Help requests from mentees. Mentors review the brief and attachments, then apply.
                Mentees compare applicants and hire the mentor they want.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {viewer === "mentor" ? (
                <Link href="/mentor/jobs" className="btn-primary" style={{ color: "#ffffff" }}>
                  Open mentor job board
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <Link
                  href={session?.user ? "/mentee/posts/new" : "/register?role=mentee"}
                  className="btn-primary"
                  style={{ color: "#ffffff" }}
                >
                  Post a job
                  <ArrowRight size={14} />
                </Link>
              )}
              {!session?.user ? (
                <Link
                  href="/register?role=mentor"
                  className="inline-flex h-10 items-center rounded-full border border-[#e4e1db] bg-white px-5 text-[13px] font-semibold text-navy"
                >
                  Become a mentor
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <JobBoard posts={posts} viewer={viewer} initialPostId={sp.job} />
      </section>
    </div>
  );
}
