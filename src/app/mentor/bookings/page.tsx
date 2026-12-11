import Link from "next/link";
import {
  CalendarCheck2,
  CheckCircle2,
  MessageSquare,
  Video,
  XCircle,
} from "lucide-react";
import { updateBookingStatus } from "@/app/mentor/actions";
import { BookingMaterialsPanel } from "@/components/portal/BookingMaterialsPanel";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PageHeader, StatusPill, Tray } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function statusTone(status: string): "success" | "warn" | "danger" | "neutral" {
  if (status === "ACCEPTED") return "success";
  if (status === "PENDING") return "warn";
  if (status === "DECLINED" || status === "CANCELLED") return "danger";
  return "neutral";
}

export default async function MentorBookingsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const bookings = await prisma.booking.findMany({
    where: { mentorId: session.user.id },
    include: {
      mentee: { select: { firstName: true, lastName: true } },
      materials: {
        include: {
          uploader: { select: { firstName: true, lastName: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { startsAt: "desc" },
  });

  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Engagements"
        title="Bookings & session materials"
        subline="Confirm mentee requests, attach Zoom or Google Meet links, and share prep resources."
        actions={
          pendingCount > 0 ? (
            <StatusPill tone="warn">
              {pendingCount} awaiting confirmation
            </StatusPill>
          ) : undefined
        }
      />

      {bookings.length === 0 ? (
        <Tray>
          <div className="mb-card p-10 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f2f0ec] text-navy">
              <CalendarCheck2 size={20} />
            </span>
            <p className="mt-3 font-display text-2xl text-navy">
              No bookings yet
            </p>
            <p className="mt-1 text-[13.5px] text-ink-soft">
              Set your weekly availability so mentees can request 1-on-1 slots.
            </p>
            <Link
              href="/mentor/availability"
              className="btn-primary mt-4 inline-flex"
              style={{ color: "#ffffff" }}
            >
              Manage availability
            </Link>
          </div>
        </Tray>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Tray key={b.id}>
              <article className="mb-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={statusTone(b.status)}>
                        {b.status === "PENDING"
                          ? "Needs confirmation"
                          : b.status === "ACCEPTED"
                            ? "Confirmed"
                            : b.status}
                      </StatusPill>
                      <span className="text-[12px] text-muted">
                        {b.startsAt.toLocaleString("en-GB", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        –{" "}
                        {b.endsAt.toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <h2 className="mt-2 text-[17px] font-semibold text-navy">
                      {b.title}
                    </h2>
                    <p className="mt-0.5 text-[13.5px] text-ink-soft">
                      Mentee:{" "}
                      <span className="font-medium text-navy">
                        {b.mentee.firstName} {b.mentee.lastName}
                      </span>
                    </p>
                    {b.notes ? (
                      <p className="mt-2 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5 text-[13px] text-ink-soft">
                        {b.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.meetingUrl ? (
                      <a
                        href={b.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-honey !h-9 !px-4 text-[12.5px]"
                      >
                        <Video size={14} />
                        Join meeting
                      </a>
                    ) : null}
                    <Link
                      href="/mentor/messages"
                      className="btn-secondary !h-9 !px-3.5 text-[12.5px]"
                    >
                      <MessageSquare size={13.5} />
                      Message mentee
                    </Link>
                  </div>
                </div>

                {/* Accept / Decline / Update Link / Complete controls */}
                {b.status === "PENDING" ? (
                  <div className="mt-4 flex flex-wrap items-end gap-2.5 rounded-xl border border-line bg-[#faf9f7] p-3.5">
                    <form
                      action={updateBookingStatus}
                      className="flex flex-1 flex-wrap items-end gap-2.5"
                    >
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="status" value="ACCEPTED" />
                      <label className="min-w-[240px] flex-1 text-[12px]">
                        <span className="mb-1 block font-medium text-ink-soft">
                          Meeting link (Zoom / Google Meet — optional)
                        </span>
                        <input
                          name="meetingUrl"
                          type="url"
                          placeholder="https://zoom.us/j/… or https://meet.google.com/…"
                          className="admin-input w-full"
                        />
                      </label>
                      <SubmitButton loadingText="Confirming…">
                        <CheckCircle2 size={14} />
                        Accept &amp; confirm
                      </SubmitButton>
                    </form>
                    <form action={updateBookingStatus}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="status" value="DECLINED" />
                      <SubmitButton variant="secondary" loadingText="Declining…">
                        <XCircle size={14} />
                        Decline
                      </SubmitButton>
                    </form>
                  </div>
                ) : null}

                {b.status === "ACCEPTED" ? (
                  <div className="mt-4 flex flex-wrap items-end justify-between gap-2.5 rounded-xl border border-line bg-[#faf9f7] p-3.5">
                    <form
                      action={updateBookingStatus}
                      className="flex flex-1 flex-wrap items-end gap-2.5"
                    >
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="status" value="ACCEPTED" />
                      <label className="min-w-[240px] flex-1 text-[12px]">
                        <span className="mb-1 block font-medium text-ink-soft">
                          {b.meetingUrl
                            ? "Update meeting link"
                            : "Attach Zoom / Google Meet link"}
                        </span>
                        <input
                          name="meetingUrl"
                          type="url"
                          defaultValue={b.meetingUrl || ""}
                          placeholder="https://zoom.us/j/… or https://meet.google.com/…"
                          className="admin-input w-full"
                        />
                      </label>
                      <SubmitButton
                        variant="secondary"
                        loadingText="Saving link…"
                      >
                        Save link
                      </SubmitButton>
                    </form>
                    <form action={updateBookingStatus}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="status" value="COMPLETED" />
                      <SubmitButton loadingText="Completing…">
                        <CheckCircle2 size={14} />
                        Mark completed
                      </SubmitButton>
                    </form>
                  </div>
                ) : null}

                {/* Shared study materials & links */}
                <BookingMaterialsPanel
                  bookingId={b.id}
                  materials={b.materials.map((m) => ({
                    id: m.id,
                    title: m.title,
                    url: m.url,
                    notes: m.notes,
                    kind: m.kind,
                    uploaderName: `${m.uploader.firstName} ${m.uploader.lastName}`,
                    mine: m.uploaderId === session.user.id,
                    createdAt: m.createdAt.toISOString(),
                  }))}
                />
              </article>
            </Tray>
          ))}
        </div>
      )}
    </div>
  );
}
