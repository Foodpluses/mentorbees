import Link from "next/link";
import { Suspense } from "react";
import { leaveMentorReview } from "@/app/interactions/actions";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function statusLabel(status: string) {
  if (status === "PENDING") return "Awaiting mentor";
  if (status === "ACCEPTED") return "Confirmed";
  if (status === "COMPLETED") return "Completed";
  if (status === "DECLINED") return "Declined";
  return status;
}

export default async function MenteeMeetingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const bookings = await prisma.booking.findMany({
    where: { menteeId: session.user.id },
    include: {
      mentor: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          mentorProfile: { select: { id: true, designation: true } },
        },
      },
      review: { select: { id: true, rating: true } },
    },
    orderBy: { startsAt: "desc" },
    take: 40,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["booked", "reviewed"]} />
      </Suspense>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-navy">Meetings</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Your requested and confirmed mentoring sessions.
          </p>
        </div>
        <Link
          href="/mentee/mentors"
          className="inline-flex h-10 items-center justify-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Book a mentor
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-6">
          <h2 className="text-lg font-semibold text-navy">No sessions yet</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Browse mentors, request a slot that fits their availability, then
            continue the conversation in Messages.
          </p>
          <Link
            href="/mentee/mentors"
            className="mt-4 inline-flex h-10 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
          >
            Browse mentors
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-xl border border-line bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    {statusLabel(booking.status)}
                  </p>
                  <h2 className="mt-1 font-semibold text-navy">{booking.title}</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    with {booking.mentor.firstName} {booking.mentor.lastName}
                    {booking.mentor.mentorProfile?.designation
                      ? ` · ${booking.mentor.mentorProfile.designation}`
                      : ""}
                  </p>
                  <p className="mt-2 text-[13px] text-muted">
                    {booking.startsAt.toLocaleString("en-GB", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    –{" "}
                    {booking.endsAt.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {booking.meetingUrl ? (
                    <a
                      href={booking.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex text-[13px] font-semibold text-navy"
                    >
                      Open meeting link
                    </a>
                  ) : null}
                </div>
                <Link
                  href="/mentee/messages"
                  className="rounded-md border border-line px-3 py-1.5 text-[12px] font-semibold text-navy"
                >
                  Open chat
                </Link>
              </div>

              {booking.status === "COMPLETED" && !booking.review ? (
                <form
                  action={leaveMentorReview}
                  className="mt-4 grid gap-2 border-t border-line pt-4 sm:grid-cols-[120px_1fr_auto]"
                >
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <select name="rating" required className="input-field" defaultValue="5">
                    <option value="5">5 ★</option>
                    <option value="4">4 ★</option>
                    <option value="3">3 ★</option>
                    <option value="2">2 ★</option>
                    <option value="1">1 ★</option>
                  </select>
                  <input
                    name="comment"
                    className="input-field"
                    placeholder="Optional feedback"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
                    style={{ color: "#ffffff" }}
                  >
                    Review
                  </button>
                </form>
              ) : null}
              {booking.review ? (
                <p className="mt-3 text-[13px] text-ink-soft">
                  You rated this session {booking.review.rating}/5.
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
