import Link from "next/link";
import { expressJobInterest } from "@/app/interactions/actions";
import { BooksScene } from "@/components/illustrations/LearningScenes";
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
        skills: { take: 3 },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.jobInterest.findMany({
      where: { mentorId: session.user.id },
      select: { jobPostId: true, status: true },
    }),
  ]);

  const interestByPost = new Map(
    myInterests.map((i) => [i.jobPostId, i.status] as const),
  );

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
          <Link href="/posts" className="text-[13px] font-semibold text-navy">
            View board
          </Link>
        </div>
        <p className="text-[12px] text-muted">{contactPolicyCopy()}</p>
        <ul className="space-y-3">
          {openPosts.map((post) => {
            const existing = interestByPost.get(post.id);
            return (
              <li
                key={post.id}
                className="rounded-xl border border-line bg-white px-4 py-4"
              >
                <p className="font-medium text-navy">{post.title}</p>
                <p className="mt-1 text-[13px] text-ink-soft">
                  {post.postedBy.firstName} {post.postedBy.lastName}
                  {post.skills.length
                    ? ` · ${post.skills.map((s) => s.name).join(", ")}`
                    : ""}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-ink-soft">
                  {post.description}
                </p>
                {existing ? (
                  <p className="mt-3 text-[12px] font-semibold text-honey-deep">
                    Interest {existing.toLowerCase()}
                  </p>
                ) : post.postedBy.id === session.user.id ? null : (
                  <form action={expressJobInterest} className="mt-3 space-y-2">
                    <input type="hidden" name="jobPostId" value={post.id} />
                    <input
                      name="message"
                      className="input-field"
                      placeholder="Optional note (no phone/email)"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
                      style={{ color: "#ffffff" }}
                    >
                      I’m interested
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
