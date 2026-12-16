"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export type AvailabilitySlotInput = {
  weekday: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  startTime: string;
  endTime: string;
};

const DAYS = [
  { weekday: 1, short: "Mon" },
  { weekday: 2, short: "Tue" },
  { weekday: 3, short: "Wed" },
  { weekday: 4, short: "Thu" },
  { weekday: 5, short: "Fri" },
  { weekday: 6, short: "Sat" },
  { weekday: 0, short: "Sun" },
] as const;

const TIME_OPTIONS = Array.from({ length: 33 }, (_, i) => {
  const totalMinutes = 6 * 60 + i * 30; // 06:00 to 22:00
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
});

function formatTime12(hhmm: string) {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

function summarizeDays(weekdays: number[]) {
  if (weekdays.length === 0) return "";
  const ordered = DAYS.filter((d) => weekdays.includes(d.weekday));
  if (
    ordered.length === 5 &&
    ordered.every((d) => d.weekday >= 1 && d.weekday <= 5)
  ) {
    return "Mon – Fri";
  }
  if (ordered.length === 2 && weekdays.includes(6) && weekdays.includes(0)) {
    return "Sat – Sun";
  }
  if (ordered.length === 7) return "Every day";
  return ordered.map((d) => d.short).join(", ");
}

export function MentorExperienceSection({
  fieldErrors,
  onClearError,
  onSlotsChange,
}: {
  fieldErrors: Record<string, string>;
  onClearError: (field: string) => void;
  onSlotsChange: (slots: AvailabilitySlotInput[]) => void;
}) {
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("21:00");

  const summary = useMemo(() => {
    if (selectedDays.length === 0 || startTime >= endTime) return "";
    return `${summarizeDays(selectedDays)} · ${formatTime12(startTime)} – ${formatTime12(endTime)}`;
  }, [selectedDays, startTime, endTime]);

  useEffect(() => {
    if (selectedDays.length === 0 || startTime >= endTime) {
      onSlotsChange([]);
      return;
    }
    onSlotsChange(
      selectedDays.map((weekday) => ({
        weekday,
        startTime,
        endTime,
      })),
    );
  }, [selectedDays, startTime, endTime, onSlotsChange]);

  function toggleDay(weekday: number) {
    setSelectedDays((prev) =>
      prev.includes(weekday)
        ? prev.filter((d) => d !== weekday)
        : [...prev, weekday],
    );
    onClearError("availability");
  }

  return (
    <section className="rounded-2xl border border-[#ece9e3] bg-[#faf9f7]/70 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#ece9e3] pb-3">
        <div>
          <h2 className="text-[13.5px] font-semibold text-navy">
            Experience &amp; availability
          </h2>
          <p className="text-[12px] text-muted">
            About you, background, hourly rate, and weekly mentoring hours.
          </p>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          03
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label-field">Role / designation *</label>
          <input
            name="designation"
            onChange={() => onClearError("designation")}
            className={cn(
              "input-field",
              fieldErrors.designation && "border-danger/50",
            )}
            placeholder="e.g. Senior Software Engineer"
          />
          {fieldErrors.designation ? (
            <p className="mt-1.5 text-[12px] text-danger">
              {fieldErrors.designation}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label className="label-field">About you *</label>
          <textarea
            name="bio"
            rows={4}
            onChange={() => onClearError("bio")}
            className={cn(
              "input-field !h-auto py-3 leading-relaxed",
              fieldErrors.bio && "border-danger/50",
            )}
            placeholder="Shown on your public mentor card — experience, strengths, and how you help mentees."
          />
          {fieldErrors.bio ? (
            <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.bio}</p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label className="label-field">Company worked *</label>
          <input
            name="companyWorked"
            onChange={() => onClearError("companyWorked")}
            className={cn(
              "input-field",
              fieldErrors.companyWorked && "border-danger/50",
            )}
            placeholder="e.g. Stripe, Barclays"
          />
          {fieldErrors.companyWorked ? (
            <p className="mt-1.5 text-[12px] text-danger">
              {fieldErrors.companyWorked}
            </p>
          ) : null}
        </div>

        <div>
          <label className="label-field">Years of experience *</label>
          <input
            name="yearsExperience"
            type="number"
            min={0}
            defaultValue="5"
            onChange={() => onClearError("yearsExperience")}
            className={cn(
              "input-field",
              fieldErrors.yearsExperience && "border-danger/50",
            )}
            placeholder="e.g. 5"
          />
          {fieldErrors.yearsExperience ? (
            <p className="mt-1.5 text-[12px] text-danger">
              {fieldErrors.yearsExperience}
            </p>
          ) : null}
        </div>

        <div>
          <label className="label-field">Hourly rate *</label>
          <div className="relative">
            <input
              name="hourlyRate"
              type="number"
              min={1}
              step="0.01"
              defaultValue="75"
              onChange={() => onClearError("hourlyRate")}
              className={cn(
                "input-field !pr-12",
                fieldErrors.hourlyRate && "border-danger/50",
              )}
              placeholder="e.g. 75"
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[12px] text-muted">
              / hr
            </span>
          </div>
          {fieldErrors.hourlyRate ? (
            <p className="mt-1.5 text-[12px] text-danger">
              {fieldErrors.hourlyRate}
            </p>
          ) : null}
        </div>

        {/* Minimalist weekly availability */}
        <div className="sm:col-span-2 pt-1">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label className="label-field !mb-0">Weekly availability *</label>
            <span className="text-[11.5px] text-muted">
              {summary || "Select days & hours"}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {DAYS.map((d) => {
              const active = selectedDays.includes(d.weekday);
              return (
                <button
                  key={d.weekday}
                  type="button"
                  onClick={() => toggleDay(d.weekday)}
                  aria-pressed={active}
                  className={cn(
                    "h-9 rounded-xl border text-[12px] font-medium transition",
                    active
                      ? "border-navy bg-navy text-white"
                      : "border-[#e4e1db] bg-white text-ink-soft hover:border-navy/25 hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {d.short}
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <select
              aria-label="Start time"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                onClearError("availability");
              }}
              className="input-field"
            >
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  From {formatTime12(t)}
                </option>
              ))}
            </select>
            <select
              aria-label="End time"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                onClearError("availability");
              }}
              className="input-field"
            >
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  Until {formatTime12(t)}
                </option>
              ))}
            </select>
          </div>

          <input type="hidden" name="availability" value={summary} />
          {fieldErrors.availability ? (
            <p className="mt-1.5 text-[12px] text-danger">
              {fieldErrors.availability}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
