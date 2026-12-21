import { JobBoard } from "@/components/jobs/JobBoard";
import { PageHeader, StatusPill } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { loadJobBoard } from "@/lib/jobs/board";
import { prisma } from "@/lib/prisma";
import { contactPolicyCopy } from "@/lib/safety/contact-filter";

export const dynamic = "force-dynamic";

export default async function MentorJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  if (!session?.user) return null;

  const [posts, profile] = await Promise.all([
    loadJobBoard(session.user.id),
    prisma.mentorProfile.findUnique({
      where: { userId: session.user.id },
      select: { isApproved: true },
    }),
  ]);

  const applied = posts.filter((p) => p.interestStatus).length;
  const hired = posts.filter((p) => p.interestStatus === "ACCEPTED").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor workspace · Jobs"
        title="Posted jobs"
        subline="Read each brief, check attachments, and apply with a short note. The mentee reviews applicants and hires one mentor."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="neutral">{applied} applied</StatusPill>
            <StatusPill tone="success">{hired} hired</StatusPill>
          </div>
        }
      />
      <p className="text-[12px] text-muted">{contactPolicyCopy()}</p>
      {!profile?.isApproved ? (
        <p className="rounded-xl border border-honey/40 bg-honey/10 px-4 py-3 text-[13px] text-navy">
          You can browse jobs now. Applying opens once your mentor profile is approved.
        </p>
      ) : null}
      <JobBoard posts={posts} viewer={profile?.isApproved ? "mentor" : "member"} initialPostId={sp.job} />
    </div>
  );
}
