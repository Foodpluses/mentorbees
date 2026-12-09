import { CalendarScene } from "@/components/illustrations/LearningScenes";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorCalendarPage() {
  const session = await auth();
  if (!session?.user) return null;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const bookings = await prisma.booking.findMany({
    where: {
      mentorId: session.user.id,
      status: { in: ["ACCEPTED", "PENDING", "COMPLETED"] },
      startsAt: { gte: monthStart, lte: monthEnd },
    },
    include: {
      mentee: { select: { firstName: true, lastName: true } },
    },
    orderBy: { startsAt: "asc" },
  });

  const byDay = new Map<number, typeof bookings>();
  for (const b of bookings) {
    const day = b.startsAt.getDate();
    const list = byDay.get(day) || [];
    list.push(b);
    byDay.set(day, list);
  }

  const daysInMonth = monthEnd.getDate();
  const startWeekday = monthStart.getDay();
  const cells: Array<number | null> = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Calendar</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {monthStart.toLocaleString("en-GB", { month: "long", year: "numeric" })}{" "}
            — accepted and pending sessions.
          </p>
        </div>
        <CalendarScene className="hidden max-h-[140px] lg:block" />
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="grid grid-cols-7 border-b border-line bg-[#fafbfc] text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="px-2 py-3">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((day, idx) => (
            <div
              key={idx}
              className="min-h-[88px] border-b border-r border-line/70 p-2 last:border-r-0"
            >
              {day ? (
                <>
                  <p className="text-[12px] font-semibold text-navy">{day}</p>
                  <ul className="mt-1 space-y-1">
                    {(byDay.get(day) || []).slice(0, 2).map((b) => (
                      <li
                        key={b.id}
                        className="truncate rounded bg-navy/90 px-1.5 py-0.5 text-[10px] font-medium text-white"
                        style={{ color: "#ffffff" }}
                        title={b.title}
                      >
                        {b.startsAt.toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        {b.mentee.firstName}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <ul className="space-y-2">
        {bookings.map((b) => (
          <li
            key={b.id}
            className="rounded-xl border border-line bg-white px-4 py-3 text-sm"
          >
            <span className="font-semibold text-navy">{b.title}</span>
            <span className="text-ink-soft">
              {" "}
              · {b.mentee.firstName} {b.mentee.lastName} ·{" "}
              {b.startsAt.toLocaleString("en-GB")} · {b.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
