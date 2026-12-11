import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  CalendarDays,
  MessageSquare,
  Star,
  Video,
} from "lucide-react";
import { Suspense } from "react";
import { leaveMentorReview } from "@/app/interactions/actions";
import { BookingMaterialsPanel } from "@/components/portal/BookingMaterialsPanel";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PageHeader, StatusPill, Tray } from "@/components/ui/Surface";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { getMenteeEntitlements } from "@/lib/plans/entitlements";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function statusTone(status: string): "success" | "warn" | "danger" | "neutral" {
  if (status === "ACCEPTED") return "success";
  if (status === "PENDING") return "warn";
  if (status === "DECLINED" || status === "CANCELLED") return "danger";
  return "neutral";
}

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

  const [bookings, entitlements] = await Promise.all([
    prisma.booking.findMany({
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
        materials: {
          include: {
            uploader: { select: { firstName: true, lastName: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { startsAt: "desc" },
      take: 40,
    }),
    getMenteeEntitlements(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["booked", "reviewed"]} />
      </Suspense>

      <PageHeader
        eyebrow="Mentee Sessions"
        title="Meetings & materials"
        subline="Track upcoming mentor sessions, join live calls, and share study docs or project links."
        actions={
          <Link
            href="/mentee/mentors"
            className="btn-primary"
            style={{ color: "#ffffff" }}
          >
            Book a mentor
            <ArrowUpRight size={14} />
          </Link>
        }
      />

      {/* Plan allowance strip */}
      <Tray>
        <div className="mb-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-honey/15 text-navy">
              <Award size={15} />
            </span>
            <div>
              <p className="font-semibold text-navy">
                {entitlements.planName} plan ·{" "}
                <span className="tabular-nums">
                  {entitlements.remainingSessions} of{" "}
                  {entitlements.totalSessions}
                </span>{" "}
                sessions left this month
              </p>
              <p className="text-[12px] text-muted">
                {entitlements.interviewSessions} interview ·{" "}
                {entitlements.projectSessions} project demo ·{" "}
                {entitlements.assessmentSessions} assessment sessions included
              </p>
            </div>
          </div>
          <Link
            href="/mentee/membership"
            className="text-[12.5px] font-semibold text-navy hover:underline"
          >
            Manage plan
          </Link>
        </div>
      </Tray>

      {bookings.length === 0 ? (
        <Tray>
          <div className="mb-card p-8 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f2f0ec] text-navy">
              <CalendarDays size={20} />
            </span>
            <h2 className="mt-3 font-display text-2xl text-navy">
              No sessions yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-ink-soft">
              Browse vetted mentors, pick a slot from their weekly availability,
              and share your interview or project materials in one place.
            </p>
            <Link
              href="/mentee/mentors"
              className="btn-primary mt-5 inline-flex"
              style={{ color: "#ffffff" }}
            >
              Browse mentors
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </Tray>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Tray key={booking.id}>
              <article className="mb-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={statusTone(booking.status)}>
                        {statusLabel(booking.status)}
                      </StatusPill>
                      <span className="text-[12px] text-muted">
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
                      </span>
                    </div>
                    <h2 className="mt-2 text-[17px] font-semibold text-navy">
                      {booking.title}
                    </h2>
                    <p className="mt-0.5 text-[13.5px] text-ink-soft">
                      with{" "}
                      <span className="font-medium text-navy">
                        {booking.mentor.firstName} {booking.mentor.lastName}
                      </span>
                      {booking.mentor.mentorProfile?.designation
                        ? ` · ${booking.mentor.mentorProfile.designation}`
                        : ""}
                    </p>
                    {booking.notes ? (
                      <p className="mt-2 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5 text-[13px] text-ink-soft">
                        {booking.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {booking.meetingUrl ? (
                      <a
                        href={booking.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-honey !h-9 !px-4 text-[12.5px]"
                      >
                        <Video size={14} />
                        Join meeting
                      </a>
                    ) : null}
                    <Link
                      href="/mentee/messages"
                      className="btn-secondary !h-9 !px-3.5 text-[12.5px]"
                    >
                      <MessageSquare size={13.5} />
                      Message
                    </Link>
                  </div>
                </div>

                {/* Shared study materials & links */}
                <BookingMaterialsPanel
                  bookingId={booking.id}
                  materials={booking.materials.map((m) => ({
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

                {/* Post-session review */}
                {booking.status === "COMPLETED" ? (
                  <div className="mt-4 border-t border-line pt-4">
                    {booking.review ? (
                      <p className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft">
                        <Star size={13.5} className="fill-honey text-honey" />
                        You rated this session {booking.review.rating} / 5
                      </p>
                    ) : (
                      <form
                        action={leaveMentorReview}
                        className="grid gap-3 rounded-xl border border-line bg-[#faf9f7] p-3.5 sm:grid-cols-[120px_1fr_auto]"
                      >
                        <input
                          type="hidden"
                          name="bookingId"
                          value={booking.id}
                        />
                        <select
                          name="rating"
                          defaultValue="5"
                          className="admin-input"
                        >
                          <option value="5">5 · Excellent</option>
                          <option value="4">4 · Great</option>
                          <option value="3">3 · Good</option>
                          <option value="2">2 · Fair</option>
                          <option value="1">1 · Poor</option>
                        </select>
                        <input
                          name="comment"
                          placeholder="Leave a quick review for your mentor…"
                          className="admin-input"
                        />
                        <SubmitButton loadingText="Submitting…">
                          Submit review
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                ) : null}
              </article>
            </Tray>
          ))}
        </div>
      )}
    </div>
  );
}
