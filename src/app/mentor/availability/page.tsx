import {
  addAvailabilitySlot,
  removeAvailabilitySlot,
} from "@/app/mentor/actions";
import { DeskScene } from "@/components/illustrations/LearningScenes";
import { Field } from "@/components/admin/AdminForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function MentorAvailabilityPage() {
  const session = await auth();
  if (!session?.user) return null;

  const profile = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
    include: { weeklySlots: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] } },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Availability</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Publish weekly windows mentees can request for sessions.
          </p>
        </div>
        <DeskScene className="hidden max-h-[140px] lg:block" />
      </div>

      <form
        action={addAvailabilitySlot}
        className="grid gap-3 rounded-xl border border-line bg-white p-5 sm:grid-cols-4"
      >
        <Field label="Weekday">
          <select name="weekday" className="input-field" defaultValue={1}>
            {days.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Start">
          <input name="startTime" type="time" required className="input-field" defaultValue="18:00" />
        </Field>
        <Field label="End">
          <input name="endTime" type="time" required className="input-field" defaultValue="20:00" />
        </Field>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-navy text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Add slot
          </button>
        </div>
      </form>

      <ul className="space-y-2">
        {(profile?.weeklySlots || []).length === 0 ? (
          <li className="rounded-xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-ink-soft">
            No weekly slots yet.
          </li>
        ) : (
          profile?.weeklySlots.map((slot) => (
            <li
              key={slot.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3"
            >
              <p className="text-sm font-medium text-navy">
                {days[slot.weekday]} · {slot.startTime} – {slot.endTime}
              </p>
              <form action={removeAvailabilitySlot}>
                <input type="hidden" name="id" value={slot.id} />
                <button
                  type="submit"
                  className="text-[12px] font-semibold text-danger"
                >
                  Remove
                </button>
              </form>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
