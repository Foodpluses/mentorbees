"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createMenteeBooking } from "@/lib/interactions/bookings";
import {
  getOrCreateConversation,
  sendChatMessage,
} from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";
import { assertNoContactSharing } from "@/lib/safety/contact-filter";
import {
  validateMaterialText,
  validateMaterialUrl,
} from "@/lib/safety/material-links";

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session;
}

function revalidateChat(paths: string[] = []) {
  for (const path of [
    "/mentee/messages",
    "/mentor/messages",
    "/mentee/meetings",
    "/mentor/bookings",
    "/mentee/posts",
    "/mentor/mentees",
    ...paths,
  ]) {
    revalidatePath(path);
  }
}

export async function startConversationWithMentor(formData: FormData) {
  const session = await requireUser();
  const mentorUserId = str(formData, "mentorUserId");
  const mentorProfileId = str(formData, "mentorProfileId");

  let mentorId = mentorUserId;
  if (!mentorId && mentorProfileId) {
    const profile = await prisma.mentorProfile.findUnique({
      where: { id: mentorProfileId },
      select: { userId: true, isApproved: true },
    });
    if (!profile?.isApproved) throw new Error("Mentor not available");
    mentorId = profile.userId;
  }
  if (!mentorId) throw new Error("Mentor required");

  // Ensure caller has mentee desk (mentors can switch and message as mentee too).
  const mentee = await prisma.menteeProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!mentee && session.user.role !== "ADMIN") {
    throw new Error("Open your mentee desk to message mentors.");
  }

  const conversation = await getOrCreateConversation({
    menteeId: session.user.id,
    mentorId,
  });

  const firstMessage = str(formData, "message");
  if (firstMessage) {
    await sendChatMessage({
      conversationId: conversation.id,
      senderId: session.user.id,
      body: firstMessage,
    });
  }

  revalidateChat([`/mentee/messages`, `/mentor/messages`]);
  redirect(`/mentee/messages?c=${conversation.id}`);
}

export type SendMessageResult =
  | { ok: true }
  | { ok: false; error: string };

export async function sendConversationMessage(
  formData: FormData,
): Promise<SendMessageResult> {
  const session = await requireUser();
  const conversationId = str(formData, "conversationId");
  const body = str(formData, "body");

  try {
    await sendChatMessage({
      conversationId,
      senderId: session.user.id,
      body,
    });
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again.",
    };
  }

  revalidateChat();
  return { ok: true };
}

export async function sendPortalSupportMessage(
  formData: FormData,
): Promise<SendMessageResult> {
  const session = await requireUser();
  const subject = str(formData, "subject");
  const body = str(formData, "message");
  if (!body) {
    return { ok: false, error: "Please write a message first." };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { firstName: true, lastName: true, email: true },
  });
  if (!user) {
    return { ok: false, error: "Account not found." };
  }

  await prisma.contactMessage.create({
    data: {
      userId: session.user.id,
      name: `${user.firstName} ${user.lastName}`.trim() || "Member",
      email: user.email,
      message: subject ? `[${subject}] ${body}` : body,
    },
  });

  revalidateChat(["/admin/messages"]);
  return { ok: true };
}

export async function requestMentorBooking(formData: FormData) {
  const session = await requireUser();
  const mentorProfileId = str(formData, "mentorProfileId");
  const title = str(formData, "title") || "Mentoring session";
  const notes = str(formData, "notes");
  const date = str(formData, "date");
  const startTime = str(formData, "startTime");
  const durationMinutes = Number(formData.get("durationMinutes") || 60);

  const booking = await createMenteeBooking({
    menteeId: session.user.id,
    mentorProfileId,
    title,
    notes,
    date,
    startTime,
    durationMinutes,
  });

  // Open / bump chat so both sides have context.
  await getOrCreateConversation({
    menteeId: session.user.id,
    mentorId: booking.mentorId,
  }).then((conversation) =>
    sendChatMessage({
      conversationId: conversation.id,
      senderId: session.user.id,
      body: `I requested a session: “${booking.title}” on ${date} at ${startTime}. Looking forward to working together.`,
    }).catch(() => undefined),
  );

  revalidateChat(["/mentee/meetings", "/mentor/bookings", "/mentor"]);
  redirect("/mentee/meetings?booked=1");
}

export type JobInterestResult =
  | { ok: true; conversationId: string }
  | { ok: false; error: string };

export async function expressJobInterest(
  formData: FormData,
): Promise<JobInterestResult> {
  const session = await requireUser();
  const jobPostId = str(formData, "jobPostId");
  const message = str(formData, "message");

  const mentor = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, isApproved: true, userId: true },
  });
  if (!mentor?.isApproved) {
    return { ok: false, error: "Your mentor profile needs approval before you can apply." };
  }

  const post = await prisma.jobPost.findUnique({
    where: { id: jobPostId },
    select: { id: true, status: true, postedById: true, title: true },
  });
  if (!post || post.status !== "OPEN") {
    return { ok: false, error: "That post isn’t open anymore." };
  }
  if (post.postedById === session.user.id) {
    return { ok: false, error: "You can’t apply to your own post." };
  }

  try {
    if (message) assertNoContactSharing(message);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Remove contact details from your note.",
    };
  }

  await prisma.jobInterest.upsert({
    where: {
      jobPostId_mentorId: {
        jobPostId,
        mentorId: session.user.id,
      },
    },
    update: { message: message || null, status: "PENDING" },
    create: {
      jobPostId,
      mentorId: session.user.id,
      message: message || null,
    },
  });

  const conversation = await getOrCreateConversation({
    menteeId: post.postedById,
    mentorId: session.user.id,
  });
  await sendChatMessage({
    conversationId: conversation.id,
    senderId: session.user.id,
    body:
      message ||
      `I’m interested in helping with your post “${post.title}”. Happy to discuss the next step on Mentorbees.`,
  });

  revalidateChat(["/mentor/mentees", "/mentor/jobs", "/mentee/posts", "/posts"]);
  return { ok: true, conversationId: conversation.id };
}

export async function respondToJobInterest(formData: FormData) {
  const session = await requireUser();
  const interestId = str(formData, "interestId");
  const decision = str(formData, "decision"); // accept | decline
  const interest = await prisma.jobInterest.findUnique({
    where: { id: interestId },
    include: { jobPost: true },
  });
  if (!interest || interest.jobPost.postedById !== session.user.id) {
    throw new Error("Interest not found");
  }

  if (decision === "accept") {
    await prisma.$transaction([
      prisma.jobInterest.update({
        where: { id: interestId },
        data: { status: "ACCEPTED" },
      }),
      prisma.jobPost.update({
        where: { id: interest.jobPostId },
        data: { status: "IN_PROGRESS" },
      }),
      prisma.jobInterest.updateMany({
        where: {
          jobPostId: interest.jobPostId,
          id: { not: interestId },
          status: "PENDING",
        },
        data: { status: "DECLINED" },
      }),
    ]);

    const conversation = await getOrCreateConversation({
      menteeId: session.user.id,
      mentorId: interest.mentorId,
    });
    await sendChatMessage({
      conversationId: conversation.id,
      senderId: session.user.id,
      body: `Thanks — I’d like to move forward with you on “${interest.jobPost.title}”. Let’s plan the first session here.`,
    });
  } else {
    await prisma.jobInterest.update({
      where: { id: interestId },
      data: { status: "DECLINED" },
    });
  }

  revalidateChat(["/mentee/posts", "/mentor/jobs", "/mentor/mentees", "/posts"]);
  redirect("/mentee/posts?updated=1");
}

export async function leaveMentorReview(formData: FormData) {
  const session = await requireUser();
  const bookingId = str(formData, "bookingId");
  const rating = Number(formData.get("rating") || 0);
  const comment = str(formData, "comment");
  if (rating < 1 || rating > 5) throw new Error("Choose a rating from 1–5.");
  if (comment) assertNoContactSharing(comment);

  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      menteeId: session.user.id,
      status: "COMPLETED",
    },
  });
  if (!booking) throw new Error("Completed session required to leave a review.");

  await prisma.review.upsert({
    where: { bookingId },
    update: { rating, comment: comment || null },
    create: {
      bookingId,
      rating,
      comment: comment || null,
      reviewerId: session.user.id,
      mentorId: booking.mentorId,
    },
  });

  const mentorProfile = await prisma.mentorProfile.findUnique({
    where: { userId: booking.mentorId },
    select: { id: true },
  });

  revalidatePath("/mentee/meetings");
  revalidatePath("/mentors");
  revalidatePath("/mentee/mentors");
  revalidatePath("/mentor");
  revalidatePath("/mentor/profile");
  if (mentorProfile) revalidatePath(`/mentors/${mentorProfile.id}`);
  redirect("/mentee/meetings?reviewed=1");
}

export async function addBookingMaterial(
  formData: FormData,
): Promise<SendMessageResult> {
  const session = await requireUser();
  const bookingId = str(formData, "bookingId");
  const title = str(formData, "title");
  const rawUrl = str(formData, "url");
  const notes = str(formData, "notes");
  const kind = str(formData, "kind") || "link";

  if (!bookingId) return { ok: false, error: "Booking is required." };
  if (!title) return { ok: false, error: "Add a title for this material." };

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { id: true, menteeId: true, mentorId: true },
  });
  if (
    !booking ||
    (booking.menteeId !== session.user.id &&
      booking.mentorId !== session.user.id)
  ) {
    return { ok: false, error: "You don’t have access to this session." };
  }

  try {
    validateMaterialText(title, notes);
    const url = validateMaterialUrl(rawUrl);

    await prisma.bookingMaterial.create({
      data: {
        bookingId: booking.id,
        uploaderId: session.user.id,
        title,
        url,
        notes: notes || null,
        kind,
      },
    });
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Could not share this material. Check the link and try again.",
    };
  }

  revalidatePath("/mentee/meetings");
  revalidatePath("/mentor/bookings");
  return { ok: true };
}

export async function deleteBookingMaterial(
  formData: FormData,
): Promise<SendMessageResult> {
  const session = await requireUser();
  const id = str(formData, "id");
  if (!id) return { ok: false, error: "Material ID required." };

  await prisma.bookingMaterial.deleteMany({
    where: { id, uploaderId: session.user.id },
  });

  revalidatePath("/mentee/meetings");
  revalidatePath("/mentor/bookings");
  return { ok: true };
}
