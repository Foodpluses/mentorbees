import { prisma } from "@/lib/prisma";
import { getMenteeEntitlements } from "@/lib/plans/entitlements";
import { assertNoContactSharing } from "@/lib/safety/contact-filter";

function parseSlotDate(dateStr: string, timeStr: string) {
  // dateStr YYYY-MM-DD, timeStr HH:MM
  const startsAt = new Date(`${dateStr}T${timeStr}:00`);
  if (Number.isNaN(startsAt.getTime())) {
    throw new Error("Pick a valid date and time.");
  }
  return startsAt;
}

export async function createMenteeBooking(params: {
  menteeId: string;
  mentorProfileId: string;
  title: string;
  notes?: string;
  date: string;
  startTime: string;
  durationMinutes?: number;
}) {
  const title = params.title.trim();
  const notes = (params.notes || "").trim();
  if (!title) throw new Error("Add a session title.");
  if (notes) assertNoContactSharing(notes);

  const mentorProfile = await prisma.mentorProfile.findUnique({
    where: { id: params.mentorProfileId },
    include: {
      weeklySlots: true,
      user: { select: { id: true, firstName: true, lastName: true } },
    },
  });
  if (!mentorProfile?.isApproved) {
    throw new Error("That mentor isn’t available for booking.");
  }
  if (mentorProfile.userId === params.menteeId) {
    throw new Error("You can’t book yourself.");
  }

  const mentee = await prisma.menteeProfile.findUnique({
    where: { userId: params.menteeId },
    select: { id: true },
  });
  if (!mentee) throw new Error("Mentee profile required.");

  const entitlements = await getMenteeEntitlements(params.menteeId);
  if (!entitlements.canBook) {
    throw new Error(
      entitlements.reason ||
        "You’ve reached your plan’s monthly session limit. Upgrade your membership to book more sessions.",
    );
  }

  const startsAt = parseSlotDate(params.date, params.startTime);
  if (startsAt.getTime() < Date.now() + 30 * 60 * 1000) {
    throw new Error("Choose a time at least 30 minutes from now.");
  }

  const weekday = startsAt.getDay(); // 0 Sun
  const slotOk =
    mentorProfile.weeklySlots.length === 0 ||
    mentorProfile.weeklySlots.some(
      (slot) =>
        slot.weekday === weekday &&
        slot.startTime <= params.startTime &&
        slot.endTime > params.startTime,
    );
  if (!slotOk) {
    throw new Error("That time isn’t in the mentor’s weekly availability.");
  }

  const duration = Math.min(
    Math.max(params.durationMinutes || 60, 30),
    180,
  );
  const endsAt = new Date(startsAt.getTime() + duration * 60 * 1000);

  const overlap = await prisma.booking.findFirst({
    where: {
      mentorId: mentorProfile.userId,
      status: { in: ["PENDING", "ACCEPTED"] },
      startsAt: { lt: endsAt },
      endsAt: { gt: startsAt },
    },
    select: { id: true },
  });
  if (overlap) {
    throw new Error("That slot is already taken. Pick another time.");
  }

  return prisma.booking.create({
    data: {
      menteeId: params.menteeId,
      mentorId: mentorProfile.userId,
      title,
      notes: notes || null,
      startsAt,
      endsAt,
      status: "PENDING",
    },
  });
}
