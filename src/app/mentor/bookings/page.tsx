import Link from "next/link";
import { updateBookingStatus } from "@/app/mentor/actions";
import { CalendarScene } from "@/components/illustrations/LearningScenes";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorBookingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const bookings = await prisma.booking.findMany({
    where: { mentorId: session.user.id },
    include: {
      mentee: { select: { firstName: true, lastName: true } },
    },
    orderBy: { startsAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Bookings</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Accept, decline, or complete session requests from mentees.
          </p>
        </div>
        <CalendarScene className="hidden max-h-[140px] lg:block" />
      </div>

      <div className="space-y-3">
        {bookings.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-white px-4 py-10 text-center text-sm text-ink-soft">
            No bookings yet.
          </p>
        ) : (
          bookings.map((b) => (
            <article
              key={b.id}
              className="rounded-xl border border-line bg-white p-5 shadow-[0_6px_20px_rgba(12,20,34,0.03)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-navy">{b.title}</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    {b.mentee.firstName} {b.mentee.lastName}
                  </p>
                  <p className="mt-2 text-[13px] text-muted">
                    {b.startsAt.toLocaleString("en-GB")} –{" "}
                    {b.endsAt.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {b.notes ? (
                    <p className="mt-3 text-sm text-ink-soft">{b.notes}</p>
                  ) : null}
                  {b.meetingUrl ? (
                    <a
                      href={b.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex text-[13px] font-semibold text-navy"
                    >
                      Meeting link
                    </a>
                  ) : null}
                </div>
                <span className="rounded-md border border-line px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  {b.status}
                </span>
              </div>
              {b.status === "PENDING" || b.status === "ACCEPTED" ? (
                <div className="mt-4 space-y-2">
                  {b.status === "PENDING" ? (
                    <div className="flex flex-wrap items-end gap-2">
                      <form action={updateBookingStatus} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="ACCEPTED" />
                        <label className="block text-[12px]">
                          <span className="mb-1 block text-muted">Meeting URL (optional)</span>
                          <input
                            name="meetingUrl"
                            type="url"
                            placeholder="https://…"
                            className="input-field !h-9 min-w-[220px]"
                          />
                        </label>
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
                          style={{ color: "#ffffff" }}
                        >
                          Accept
                        </button>
                      </form>
                      <form action={updateBookingStatus}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="DECLINED" />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
                        >
                          Decline
                        </button>
                      </form>
                    </div>
                  ) : null}
                  {b.status === "ACCEPTED" ? (
                    <div className="flex flex-wrap gap-2">
                      <form action={updateBookingStatus}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="status" value="COMPLETED" />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
                        >
                          Mark completed
                        </button>
                      </form>
                      <Link
                        href="/mentor/messages"
                        className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
                      >
                        Open chat
                      </Link>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
