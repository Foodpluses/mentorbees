import Link from "next/link";
import { BooksScene } from "@/components/illustrations/LearningScenes";
import { auth } from "@/lib/auth";
import { loadJobBoard } from "@/lib/jobs/board";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorMenteesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [bookings, jobCards] = await Promise.all([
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
    loadJobBoard(session.user.id),
  ]);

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

      <section className="mb-tray p-1.5">
        <div className="mb-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl text-navy">Posted jobs</h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              {jobCards.filter((j) => j.status === "OPEN").length} open requests you can review and apply to.
            </p>
          </div>
          <Link
            href="/mentor/jobs"
            className="inline-flex h-10 items-center rounded-full bg-navy px-5 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Browse jobs
          </Link>
        </div>
      </section>
    </div>
  );
}
