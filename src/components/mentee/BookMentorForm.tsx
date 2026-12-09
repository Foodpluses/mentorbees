"use client";

import { useState } from "react";
import { requestMentorBooking } from "@/app/interactions/actions";
import { Button } from "@/components/ui/Button";
import { contactPolicyCopy } from "@/lib/safety/contact-filter";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BookMentorForm({
  mentorProfileId,
  mentorName,
  availability,
}: {
  mentorProfileId: string;
  mentorName: string;
  availability: Array<{ weekday: number; startTime: string; endTime: string }>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slots =
    availability.length > 0
      ? availability
      : [{ weekday: 1, startTime: "09:00", endTime: "17:00" }];

  return (
    <form
      className="space-y-3 rounded-2xl border border-line bg-white p-5"
      action={async (formData) => {
        setPending(true);
        setError(null);
        try {
          await requestMentorBooking(formData);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Could not request booking.",
          );
          setPending(false);
        }
      }}
    >
      <input type="hidden" name="mentorProfileId" value={mentorProfileId} />
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-honey-deep">
          Book a session
        </p>
        <h2 className="mt-1 font-display text-2xl text-navy">
          Request time with {mentorName}
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Pick a slot. Your mentor accepts from their bookings desk, then you
          meet on Mentorbees chat.
        </p>
      </div>

      <label className="block text-sm">
        <span className="label-field">Session title</span>
        <input
          name="title"
          required
          defaultValue="Interview practice session"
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
        <select name="durationMinutes" className="input-field" defaultValue="60">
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
          placeholder="What do you want to practise?"
        />
      </label>

      <div className="rounded-xl bg-[#f7f8fa] px-3 py-2.5 text-[12px] text-ink-soft">
        <p className="font-semibold text-navy">Weekly availability</p>
        <ul className="mt-1 space-y-0.5">
          {slots.map((slot) => (
            <li key={`${slot.weekday}-${slot.startTime}-${slot.endTime}`}>
              {WEEKDAYS[slot.weekday] || "Day"} · {slot.startTime}–{slot.endTime}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-muted">{contactPolicyCopy()}</p>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <Button type="submit" loading={pending} loadingText="Requesting…" fullWidth>
        Request session
      </Button>
    </form>
  );
}
