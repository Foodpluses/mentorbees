import Link from "next/link";
import {
  CalendarCheck2,
  Clock3,
  Users,
  Wallet,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeroBand } from "@/components/illustrations/LearningScenes";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [profile, pending, upcoming, menteeIds, payouts] = await Promise.all([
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
  ]);

  const pendingPayoutCents = payouts
    .filter((p) => p.status === "PENDING")
    .reduce((sum, p) => sum + p.amountCents, 0);

  return (
    <div className="space-y-8">
      <DashboardHeroBand
        title={`Welcome back, ${session.user.firstName}`}
        subtitle="Sessions, mentees, availability, and payouts — all in one ops desk."
        scene="hive"
      >
        <Link
          href="/mentor/bookings"
          className="inline-flex h-10 items-center rounded-md bg-honey px-4 text-[13px] font-semibold text-navy"
        >
          Review bookings
        </Link>
        <Link
          href="/mentor/availability"
          className="inline-flex h-10 items-center rounded-md border border-white/25 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur"
        >
          Set availability
        </Link>
      </DashboardHeroBand>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Pending bookings",
            value: String(pending),
            href: "/mentor/bookings",
            icon: CalendarCheck2,
          },
          {
            label: "Active mentees",
            value: String(menteeIds.length),
            href: "/mentor/mentees",
            icon: Users,
          },
          {
            label: "Weekly slots",
            value: String(profile?.weeklySlots.length || 0),
            href: "/mentor/availability",
            icon: Clock3,
          },
          {
            label: "Pending payout",
            value: `$${(pendingPayoutCents / 100).toFixed(0)}`,
            href: "/mentor/payouts",
            icon: Wallet,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(12,20,34,0.03)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(12,20,34,0.07)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {stat.label}
                </p>
                <Icon size={16} className="text-honey-deep" />
              </div>
              <p className="mt-3 font-display text-3xl text-navy">{stat.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-navy">Upcoming sessions</h2>
            <Link href="/mentor/calendar" className="text-[13px] font-semibold text-navy">
              Calendar
            </Link>
          </div>
          <ul className="mt-5 space-y-3">
            {upcoming.length === 0 ? (
              <li className="rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-ink-soft">
                No upcoming sessions yet.
              </li>
            ) : (
              upcoming.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line/80 bg-[#fafbfc] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-navy">{b.title}</p>
                    <p className="text-[13px] text-ink-soft">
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
                  <span className="rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {b.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl text-navy">Mentor card</h2>
          <p className="mt-2 text-sm text-ink-soft">
            {profile?.designation || "Mentor"} ·{" "}
            {profile
              ? `${formatMoney(Number(profile.hourlyRate), profile.rateCurrency)}/hr`
              : "Set your rate"}
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
            {profile?.bio || "Add a short bio so mentees know how you coach."}
          </p>
          <p className="mt-4 text-[12px] text-muted">
            {profile?.skills.map((s) => s.name).join(" · ") || "No skills yet"}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/mentor/profile"
              className="inline-flex h-9 items-center rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Edit profile
            </Link>
            {profile ? (
              <Link
                href={`/mentors/${profile.id}`}
                className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
              >
                Public page
              </Link>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
