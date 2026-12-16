import Link from "next/link";
import { BooksScene } from "@/components/illustrations/LearningScenes";
import { MentorJobsBoard, type MentorJobCard } from "@/components/mentor/MentorJobsBoard";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contactPolicyCopy } from "@/lib/safety/contact-filter";

export const dynamic = "force-dynamic";

export default async function MentorMenteesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [bookings, openPosts, myInterests] = await Promise.all([
    prisma.booking.findMany({
      where: { mentorId: session.user.id },
      include: {
        mentee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            townCity: true,
            country: true,
          },
        },
      },
      orderBy: { startsAt: "desc" },
    }),
    prisma.jobPost.findMany({
      where: { status: "OPEN" },
      include: {
        postedBy: { select: { id: true, firstName: true, lastName: true } },
        skills: { take: 4 },
        technologies: { take: 6 },
        industries: { take: 2 },
        attachments: {
          select: {
            id: true,
            fileName: true,
            fileUrl: true,
            mimeType: true,
            sizeBytes: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.jobInterest.findMany({
      where: { mentorId: session.user.id },
      select: { jobPostId: true, status: true },
    }),
  ]);

  const interestByPost = new Map(
    myInterests.map((i) => [i.jobPostId, i.status] as const),
  );

  const jobCards: MentorJobCard[] = openPosts.map((post) => ({
    id: post.id,
    title: post.title,
    description: post.description,
    duration: post.duration,
    createdAt: post.createdAt.toISOString(),
    postedBy: post.postedBy,
    skills: post.skills.map((s) => ({ name: s.name })),
    technologies: post.technologies.map((t) => ({ name: t.name })),
    industries: post.industries.map((i) => ({ name: i.name })),
    attachments: post.attachments,
    interestStatus: interestByPost.get(post.id) || null,
    isOwn: post.postedBy.id === session.user.id,
  }));

  const byMentee = new Map<
    string,
    {
      mentee: (typeof bookings)[0]["mentee"];
      count: number;
      lastAt: Date;
    }
  >();
  for (const b of bookings) {
    const cur = byMentee.get(b.menteeId);
    if (!cur) {
      byMentee.set(b.menteeId, {
        mentee: b.mentee,
        count: 1,
        lastAt: b.startsAt,
      });
    } else {
      cur.count += 1;
      if (b.startsAt > cur.lastAt) cur.lastAt = b.startsAt;
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Mentees</h1>
          <p className="mt-1 text-sm text-ink-soft">
            People you’ve booked with, plus open help requests you can support.
          </p>
        </div>
        <BooksScene className="hidden max-h-[140px] lg:block" />
      </div>

      <section className="grid gap-3 sm:grid-cols-2">
        {[...byMentee.values()].length === 0 ? (
          <p className="col-span-full rounded-xl border border-dashed border-line bg-white px-4 py-10 text-center text-sm text-ink-soft">
            No mentee relationships yet — accept a booking or respond to a post.
          </p>
        ) : (
          [...byMentee.values()].map(({ mentee, count, lastAt }) => (
            <article
              key={mentee.id}
              className="rounded-xl border border-line bg-white p-5"
            >
              <h2 className="text-lg font-semibold text-navy">
                {mentee.firstName} {mentee.lastName}
              </h2>
              <p className="mt-3 text-[12px] text-muted">
                {count} session{count === 1 ? "" : "s"} · Last{" "}
                {lastAt.toLocaleDateString("en-GB")}
                {mentee.townCity ? ` · ${mentee.townCity}` : ""}
              </p>
              <Link
                href="/mentor/messages"
                className="mt-4 inline-flex text-[13px] font-semibold text-navy"
              >
                Open chat
              </Link>
            </article>
          ))
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-navy">Open help requests</h2>
        </div>
        <p className="text-[12px] text-muted">{contactPolicyCopy()}</p>
        <MentorJobsBoard posts={jobCards} />
      </section>
    </div>
  );
}
