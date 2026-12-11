"use client";

import Link from "next/link";
import { Award, CalendarDays } from "lucide-react";
import { useState } from "react";
import { requestMentorBooking } from "@/app/interactions/actions";
import { Button } from "@/components/ui/Button";
import type { MenteeEntitlements } from "@/lib/plans/entitlements";
import { contactPolicyCopy } from "@/lib/safety/contact-filter";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BookMentorForm({
  mentorProfileId,
  mentorName,
  availability,
  entitlements,
}: {
  mentorProfileId: string;
  mentorName: string;
  availability: Array<{ weekday: number; startTime: string; endTime: string }>;
  entitlements?: MenteeEntitlements | null;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionType, setSessionType] = useState("Interview Q&A & mock panel");

  const slots =
    availability.length > 0
      ? availability
      : [{ weekday: 1, startTime: "09:00", endTime: "17:00" }];

  const blockedByPlan = entitlements ? !entitlements.canBook : false;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || blockedByPlan) return;
    setPending(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await requestMentorBooking(fd);
    } catch (err) {
      // Next.js redirect() throws a special error with digest NEXT_REDIRECT; rethrow it
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        typeof (err as { digest?: unknown }).digest === "string" &&
        (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
      ) {
        throw err;
      }
      setError(
        err instanceof Error ? err.message : "Could not request booking.",
      );
      setPending(false);
    }
  }

  return (
    <div className="mb-tray p-1.5">
      <form onSubmit={onSubmit} className="mb-card space-y-4 p-5 sm:p-6">
        <input type="hidden" name="mentorProfileId" value={mentorProfileId} />

        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
            <CalendarDays size={12.5} />
            Book a session
          </p>
          <h2 className="mt-1 font-display text-2xl text-navy">
            Request time with {mentorName}
          </h2>
          <p className="mt-1 text-[13px] text-ink-soft">
            Pick a slot. Your mentor confirms from their bookings desk and can
            attach a meeting link &amp; prep materials.
          </p>
        </div>

        {entitlements ? (
          <div className="rounded-xl border border-line bg-[#faf9f7] px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy">
                <Award size={13.5} className="text-honey-deep" />
                {entitlements.planName} plan
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-navy shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                {entitlements.remainingSessions} of {entitlements.totalSessions}{" "}
                sessions left
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-muted">
              Includes {entitlements.interviewSessions} interview ·{" "}
              {entitlements.projectSessions} project demo ·{" "}
              {entitlements.assessmentSessions} assessment sessions / mo.
            </p>
            {blockedByPlan ? (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                <span>Monthly session allowance reached.</span>
                <Link
                  href="/mentee/membership"
                  className="shrink-0 font-semibold text-navy underline"
                >
                  Upgrade plan
                </Link>
              </div>
            ) : null}
          </div>
        ) : null}

        <label className="block text-sm">
          <span className="label-field">Session focus</span>
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value)}
            className="input-field"
          >
            <option value="Interview Q&A & mock panel">
              Interview Q&amp;A &amp; mock panel
            </option>
            <option value="Live project presentation demo">
              Live project presentation demo
            </option>
            <option value="Assessment & technical prep">
              Assessment &amp; technical prep
            </option>
            <option value="Career & CV strategy review">
              Career &amp; CV strategy review
            </option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="label-field">Session title</span>
          <input
            name="title"
            required
            key={sessionType}
            defaultValue={sessionType}
            className="input-field"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="label-field">Date</span>
            <input name="date" type="date" required className="input-field" />
          </label>
          <label className="block text-sm">
            <span className="label-field">Start time</span>
            <input
              name="startTime"
              type="time"
              required
              defaultValue={slots[0]?.startTime || "10:00"}
              className="input-field"
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="label-field">Duration</span>
          <select
            name="durationMinutes"
            className="input-field"
            defaultValue="60"
          >
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">60 minutes</option>
            <option value="90">90 minutes</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="label-field">Notes for your mentor</span>
          <textarea
            name="notes"
            rows={3}
            className="input-field"
            placeholder="Share the role, company, or project you want to work on…"
          />
        </label>

        <div className="rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5 text-[12px] text-ink-soft">
          <p className="font-semibold text-navy">Weekly availability</p>
          <ul className="mt-1 space-y-0.5">
            {slots.map((slot) => (
              <li key={`${slot.weekday}-${slot.startTime}-${slot.endTime}`}>
                {WEEKDAYS[slot.weekday] || "Day"} · {slot.startTime}–
                {slot.endTime}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11.5px] text-muted">{contactPolicyCopy()}</p>
        </div>

        {error ? <p className="text-[13px] text-danger">{error}</p> : null}

        <Button
          type="submit"
          loading={pending}
          loadingText="Requesting…"
          disabled={blockedByPlan}
          fullWidth
        >
          {blockedByPlan ? "Upgrade plan to book" : "Request session"}
        </Button>
      </form>
    </div>
  );
}
