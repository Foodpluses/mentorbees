"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { BookingStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { getOrCreateConversation } from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";

async function requireMentor() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") return session;
  const mentor = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!mentor) redirect("/dashboard");
  return session;
}

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

export async function updateBookingStatus(formData: FormData) {
  const session = await requireMentor();
  const id = str(formData, "id");
  const status = str(formData, "status") as BookingStatus;
  const allowed: BookingStatus[] = [
    "ACCEPTED",
    "DECLINED",
    "CANCELLED",
    "COMPLETED",
  ];
  if (!allowed.includes(status)) throw new Error("Invalid status");

  const booking = await prisma.booking.findFirst({
    where: { id, mentorId: session.user.id },
  });
  if (!booking) throw new Error("Booking not found");

  const meetingUrl = str(formData, "meetingUrl") || null;
  await prisma.booking.update({
    where: { id },
    data: {
      status,
      ...(meetingUrl ? { meetingUrl } : {}),
    },
  });

  // Post a clean status update into the mentoring chat thread so the mentee is notified
  try {
    const conversation = await getOrCreateConversation({
      menteeId: booking.menteeId,
      mentorId: booking.mentorId,
    });
    const when = booking.startsAt.toLocaleString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
    const note =
      status === "ACCEPTED"
        ? `Session confirmed: “${booking.title}” on ${when}.${meetingUrl ? " I’ve attached the meeting link on your Meetings page." : ""}`
        : status === "COMPLETED"
          ? `Marked “${booking.title}” as completed. You can review our session and shared materials anytime on your Meetings page.`
          : status === "DECLINED"
            ? `I couldn’t make the requested slot for “${booking.title}” (${when}). Feel free to pick another time from my weekly availability.`
            : null;
    if (note) {
      await prisma.$transaction([
        prisma.chatMessage.create({
          data: {
            conversationId: conversation.id,
            senderId: session.user.id,
            body: note,
          },
        }),
        prisma.conversation.update({
          where: { id: conversation.id },
          data: { lastMessageAt: new Date() },
        }),
      ]);
    }
  } catch {
    // non-fatal if chat notice fails
  }

  revalidatePath("/mentor");
  revalidatePath("/mentor/bookings");
  revalidatePath("/mentor/calendar");
  revalidatePath("/mentor/mentees");
  revalidatePath("/mentee");
  revalidatePath("/mentee/meetings");
  revalidatePath("/mentee/messages");
  revalidatePath("/mentor/messages");
}

export async function addAvailabilitySlot(formData: FormData) {
  const session = await requireMentor();
  const profile = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) throw new Error("Mentor profile required");

  const weekday = Number(formData.get("weekday") || 1);
  const startTime = str(formData, "startTime");
  const endTime = str(formData, "endTime");
  if (!startTime || !endTime) throw new Error("Times required");

  await prisma.mentorAvailability.upsert({
    where: {
      mentorProfileId_weekday_startTime_endTime: {
        mentorProfileId: profile.id,
        weekday,
        startTime,
        endTime,
      },
    },
    update: {},
    create: {
      mentorProfileId: profile.id,
      weekday,
      startTime,
      endTime,
    },
  });

  revalidatePath("/mentor/availability");
}

export async function removeAvailabilitySlot(formData: FormData) {
  const session = await requireMentor();
  const id = str(formData, "id");
  const profile = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) throw new Error("Mentor profile required");

  await prisma.mentorAvailability.deleteMany({
    where: { id, mentorProfileId: profile.id },
  });
  revalidatePath("/mentor/availability");
}

export async function createMentorResource(formData: FormData) {
  const session = await requireMentor();
  const title = str(formData, "title");
  const url = str(formData, "url") || null;
  const kind = str(formData, "kind") || "link";
  const notes = str(formData, "notes") || null;
  if (!title) throw new Error("Title required");

  await prisma.mentorResource.create({
    data: {
      mentorId: session.user.id,
      title,
      url,
      kind,
      notes,
    },
  });
  revalidatePath("/mentor/resources");
}

export async function deleteMentorResource(formData: FormData) {
  const session = await requireMentor();
  const id = str(formData, "id");
  await prisma.mentorResource.deleteMany({
    where: { id, mentorId: session.user.id },
  });
  revalidatePath("/mentor/resources");
}

export async function updateMentorProfile(formData: FormData) {
  const session = await requireMentor();
  const firstName = str(formData, "firstName");
  const lastName = str(formData, "lastName");
  if (!firstName || !lastName) throw new Error("First and last name are required.");

  const mobile = str(formData, "mobile") || null;
  const townCity = str(formData, "townCity") || null;
  const country = str(formData, "country") || null;
  const designation = str(formData, "designation") || null;
  const bio = str(formData, "bio") || null;
  const companyWorked = str(formData, "companyWorked") || null;
  const availability = str(formData, "availability") || null;
  const hourlyRate = Number(formData.get("hourlyRate") || 0);
  const yearsExperience = Number(formData.get("yearsExperience") || 0);
  const skillIds = formData.getAll("skillIds").map(String).filter(Boolean);
  const technologyIds = formData
    .getAll("technologyIds")
    .map(String)
    .filter(Boolean);
  const industryIds = formData.getAll("industryIds").map(String).filter(Boolean);
  const certificationIds = formData
    .getAll("certificationIds")
    .map(String)
    .filter(Boolean);

  if (skillIds.length === 0) throw new Error("Select at least one skill.");
  if (technologyIds.length === 0) {
    throw new Error("Select at least one technology.");
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { firstName, lastName, mobile, townCity, country },
  });

  const profile = await prisma.mentorProfile.upsert({
    where: { userId: session.user.id },
    update: {
      designation,
      bio,
      companyWorked,
      availability,
      hourlyRate,
      yearsExperience,
      skills: { set: skillIds.map((id) => ({ id })) },
      technologies: { set: technologyIds.map((id) => ({ id })) },
      industries: { set: industryIds.map((id) => ({ id })) },
      certifications: { set: certificationIds.map((id) => ({ id })) },
    },
    create: {
      userId: session.user.id,
      designation,
      bio,
      companyWorked,
      availability,
      hourlyRate,
      yearsExperience,
      skills: { connect: skillIds.map((id) => ({ id })) },
      technologies: { connect: technologyIds.map((id) => ({ id })) },
      industries: { connect: industryIds.map((id) => ({ id })) },
      certifications: { connect: certificationIds.map((id) => ({ id })) },
    },
    select: { id: true },
  });

  // Keep mentee-desk matching tags in sync when mentors also use that workspace.
  await prisma.menteeProfile.upsert({
    where: { userId: session.user.id },
    update: {
      skills: { set: skillIds.map((id) => ({ id })) },
      technologies: { set: technologyIds.map((id) => ({ id })) },
    },
    create: {
      userId: session.user.id,
      skills: { connect: skillIds.map((id) => ({ id })) },
      technologies: { connect: technologyIds.map((id) => ({ id })) },
    },
  });

  revalidatePath("/mentor/profile");
  revalidatePath("/mentor");
  revalidatePath("/mentors");
  revalidatePath("/mentee/mentors");
  revalidatePath(`/mentors/${profile.id}`);
}

export async function sendMentorSupportMessage(formData: FormData) {
  const session = await requireMentor();
  const message = str(formData, "message");
  if (!message) throw new Error("Message required");

  await prisma.contactMessage.create({
    data: {
      name: `${session.user.firstName} ${session.user.lastName}`,
      email: session.user.email,
      message: `[Mentor support] ${message}`,
      userId: session.user.id,
    },
  });
  revalidatePath("/mentor/messages");
}
