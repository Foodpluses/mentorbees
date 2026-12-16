import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  Award,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { UpcomingSessionAlert } from "@/components/portal/UpcomingSessionAlert";
import { StarRating } from "@/components/ui/StarRating";
import {
  EmptyPanel,
  MetricTile,
  PageHeader,
  Panel,
  StatusPill,
  Tray,
} from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function MentorDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [profile, pending, upcoming, menteeIds, payouts, reviews] =
    await Promise.all([
      prisma.mentorProfile.findUnique({
        where: { userId: session.user.id },
        include: { skills: true, weeklySlots: true },
      }),
      prisma.booking.count({
        where: { mentorId: session.user.id, status: "PENDING" },
      }),
      prisma.booking.findMany({
        where: {
          mentorId: session.user.id,
          status: { in: ["ACCEPTED", "PENDING"] },
          startsAt: { gte: new Date() },
        },
        include: {
          mentee: { select: { firstName: true, lastName: true, email: true } },
        },
        orderBy: { startsAt: "asc" },
        take: 5,
      }),
      prisma.booking.findMany({
        where: { mentorId: session.user.id },
        select: { menteeId: true },
        distinct: ["menteeId"],
      }),
      prisma.mentorPayout.findMany({
        where: { mentorId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.review.findMany({
        where: { mentorId: session.user.id },
        select: { rating: true },
      }),
    ]);

  const pendingPayoutCents = payouts
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amountCents, 0);
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Workspace"
        title={
          profile?.createdAt &&
          Date.now() - profile.createdAt.getTime() < 15 * 60 * 1000
            ? `Welcome to Mentorbees, ${session.user.firstName}`
            : `Welcome back, ${session.user.firstName}`
        }
        subline="Sessions, mentees, weekly availability, and payouts — organised in one compact desk."
        actions={
          <>
            <Link href="/mentor/availability" className="btn-secondary">
              Set availability
            </Link>
            <Link
              href="/mentor/bookings"
              className="btn-primary"
              style={{ color: "#ffffff" }}
            >
              Review bookings
              <ArrowUpRight size={14} />
            </Link>
          </>
        }
      />

      {upcoming[0] ? (
        <UpcomingSessionAlert
          portal="mentor"
          session={{
            id: upcoming[0].id,
            title: upcoming[0].title,
            peerName: `${upcoming[0].mentee.firstName} ${upcoming[0].mentee.lastName}`,
            startsAt: upcoming[0].startsAt,
            endsAt: upcoming[0].endsAt,
            status: upcoming[0].status,
            meetingUrl: upcoming[0].meetingUrl,
          }}
        />
      ) : null}

      <Tray
        delay={40}
        footer={
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center text-[12px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Hourly rate</span>
              <span className="font-semibold text-navy tabular-nums">
                {profile
                  ? `${formatMoney(Number(profile.hourlyRate), profile.rateCurrency)}/hr`
                  : "Not set"}
              </span>
            </span>
            <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Rating</span>
              <StarRating
                value={avgRating}
                reviewCount={reviews.length}
                showValue
                size={12}
              />
            </span>
            <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Weekly slots</span>
              <span className="font-semibold text-navy tabular-nums">
                {profile?.weeklySlots.length || 0} open
              </span>
              <Link
                href="/mentor/availability"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Edit
              </Link>
            </span>
          </div>
        }
      >
        <div className="mb-hero-card px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-white/85">
                <Award size={11.5} className="text-honey" />
                MENTOR OPERATIONS DESK
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] leading-[1.12] tracking-[-0.025em] text-white sm:text-[2.1rem]">
                {pending > 0
                  ? `You have ${pending} booking ${pending === 1 ? "request" : "requests"} awaiting review.`
                  : "Your calendar is clear and ready for new mentees."}
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                Keep your availability fresh and respond quickly to booking asks
                to stay prominent in the mentor directory.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/mentor/bookings" className="btn-honey text-[13px]">
                Review bookings
              </Link>
              <Link
                href="/mentor/messages"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                style={{ color: "#ffffff" }}
              >
                Open inbox
                <ArrowUpRight size={13.5} />
              </Link>
            </div>
          </div>
        </div>
      </Tray>

      <div
        className="mb-in grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
        style={{ ["--mb-delay" as string]: "80ms" }}
      >
        <MetricTile
          label="Pending bookings"
          value={pending}
          icon={CalendarCheck2}
          href="/mentor/bookings"
          accent={pending > 0 ? "honey" : "default"}
        />
        <MetricTile
          label="Active mentees"
          value={menteeIds.length}
          icon={Users}
          href="/mentor/mentees"
        />
        <MetricTile
          label="Avg rating"
          value={avgRating != null ? avgRating.toFixed(1) : "—"}
          icon={Star}
          href="/mentor/profile"
          accent={avgRating != null && avgRating >= 4.5 ? "honey" : "default"}
        />
        <MetricTile
          label="Weekly slots"
          value={profile?.weeklySlots.length || 0}
          icon={Clock3}
          href="/mentor/availability"
        />
        <MetricTile
          label="Pending payout"
          value={`$${(pendingPayoutCents / 100).toFixed(0)}`}
          icon={Wallet}
          href="/mentor/payouts"
          accent="success"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.85fr]">
        <Panel
          title="Upcoming sessions"
          caption="Confirmed and pending calls sorted chronologically."
          footerLabel="Open full calendar"
          footerHref="/mentor/calendar"
          delay={120}
        >
          {upcoming.length === 0 ? (
            <EmptyPanel
              icon={CalendarDays}
              title="No upcoming sessions yet"
              description="Once a mentee books one of your weekly slots, it will appear here."
              action={
                <Link href="/mentor/availability" className="btn-secondary text-[12.5px]">
                  Configure availability
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-[#ece9e3]">
              {upcoming.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-[#faf9f7]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-navy">
                      {b.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-soft tabular-nums">
                      {b.mentee.firstName} {b.mentee.lastName} ·{" "}
                      {b.startsAt.toLocaleString("en-GB", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <StatusPill tone={b.status === "ACCEPTED" ? "success" : "warn"}>
                    {b.status}
                  </StatusPill>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Public mentor card"
          caption="How mentees see your profile in the directory."
          footerLabel="Edit mentor profile"
          footerHref="/mentor/profile"
          delay={160}
        >
          <div className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13.5px] font-semibold text-navy">
                  {profile?.designation || "Mentor"}
                </p>
                <span className="rounded-full bg-[#fbf5e4] px-2.5 py-0.5 text-[11.5px] font-semibold text-honey-deep tabular-nums">
                  {profile
                    ? `${formatMoney(Number(profile.hourlyRate), profile.rateCurrency)}/hr`
                    : "Rate not set"}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] leading-relaxed text-ink-soft">
                {profile?.bio ||
                  "Add a concise bio so mentees immediately understand how you coach."}
              </p>
              {profile?.skills.length ? (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {profile.skills.slice(0, 6).map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/mentor/profile"
                className="btn-primary text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                Edit profile
              </Link>
              {profile ? (
                <Link
                  href={`/mentors/${profile.id}`}
                  className="btn-secondary text-[12.5px]"
                >
                  Public page
                  <ArrowUpRight size={13} />
                </Link>
              ) : null}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
