import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  MessageSquare,
  Video,
} from "lucide-react";

export type UpcomingSessionData = {
  id: string;
  title: string;
  peerName: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
  meetingUrl: string | null;
};

function formatCountdown(startsAt: Date) {
  const diffMs = startsAt.getTime() - Date.now();
  if (diffMs <= 0) return "Live now";
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `In ${mins} min`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `In ${hrs} hr${hrs === 1 ? "" : "s"}`;
  const days = Math.round(hrs / 24);
  return days === 1 ? "Tomorrow" : `In ${days} days`;
}

export function UpcomingSessionAlert({
  portal,
  session,
}: {
  portal: "mentee" | "mentor";
  session: UpcomingSessionData;
}) {
  const isConfirmed = session.status === "ACCEPTED";
  const manageHref =
    portal === "mentor" ? "/mentor/bookings" : "/mentee/meetings";
  const messagesHref = `/${portal}/messages`;

  return (
    <div className="mb-tray p-1.5">
      <div className="relative overflow-hidden rounded-[16px] bg-[#141c2c] px-5 py-4 text-white shadow-[0_14px_34px_-12px_rgba(12,18,30,0.45)] sm:px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 100% at 100% 0%, rgba(212,160,23,0.22), transparent 65%)",
          }}
        />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-honey/20 text-honey">
              <CalendarClock size={18} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-honey px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-navy">
                  {formatCountdown(session.startsAt)}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-white/90">
                  {isConfirmed
                    ? "Confirmed session"
                    : portal === "mentor"
                      ? "Needs your confirmation"
                      : "Awaiting mentor confirmation"}
                </span>
              </div>
              <p className="mt-1.5 text-[15px] font-semibold text-white">
                {session.title}{" "}
                <span className="font-normal text-white/75">
                  with {session.peerName}
                </span>
              </p>
              <p className="mt-0.5 text-[12.5px] text-white/70">
                {session.startsAt.toLocaleString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                –{" "}
                {session.endsAt.toLocaleTimeString("en-GB", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isConfirmed && session.meetingUrl ? (
              <a
                href={session.meetingUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-honey !h-9 !px-4 text-[12.5px]"
              >
                <Video size={14} />
                Join meeting
              </a>
            ) : null}
            <Link
              href={manageHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-white/20"
              style={{ color: "#ffffff" }}
            >
              {portal === "mentor" && !isConfirmed
                ? "Review & accept"
                : "Session & materials"}
              <ArrowUpRight size={13.5} />
            </Link>
            <Link
              href={messagesHref}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              title="Open chat"
              aria-label="Open chat"
              style={{ color: "#ffffff" }}
            >
              <MessageSquare size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
