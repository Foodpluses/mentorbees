"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { JobPostStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertNoContactSharing } from "@/lib/safety/contact-filter";

async function requireMentee() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") return session;
  const mentee = await prisma.menteeProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!mentee) redirect("/dashboard");
  return session;
}

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

export async function createMenteeJobPost(formData: FormData) {
  const session = await requireMentee();
  const title = str(formData, "title");
  const description = str(formData, "description");
  const industryId = str(formData, "industryId");
  const skillId = str(formData, "skillId");

  if (!title || !description) {
    throw new Error("Title and description are required");
  }
  assertNoContactSharing(`${title}\n${description}`);

  await prisma.jobPost.create({
    data: {
      title,
      description,
      postedById: session.user.id,
      status: "OPEN",
      industries: industryId ? { connect: [{ id: industryId }] } : undefined,
      skills: skillId ? { connect: [{ id: skillId }] } : undefined,
    },
  });

  revalidatePath("/mentee/posts");
  revalidatePath("/mentee");
  redirect("/mentee/posts");
}

export async function updateMenteeJobStatus(formData: FormData) {
  const session = await requireMentee();
  const id = str(formData, "id");
  const status = str(formData, "status") as JobPostStatus;

  const post = await prisma.jobPost.findFirst({
    where: { id, postedById: session.user.id },
  });
  if (!post) throw new Error("Post not found");

  await prisma.jobPost.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/mentee/posts");
  revalidatePath("/mentee/archive");
  revalidatePath("/mentee");
}

export async function updateMenteeProfile(formData: FormData) {
  const session = await requireMentee();
  const firstName = str(formData, "firstName");
  const lastName = str(formData, "lastName");
  const mobile = str(formData, "mobile") || null;
  const townCity = str(formData, "townCity") || null;
  const country = str(formData, "country") || null;
  const postalCode = str(formData, "postalCode") || null;
  const currency = str(formData, "currency") || "GBP";
  const bio = str(formData, "bio") || null;
  const skillIds = formData.getAll("skillIds").map(String).filter(Boolean);
  const technologyIds = formData
    .getAll("technologyIds")
    .map(String)
    .filter(Boolean);

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      firstName,
      lastName,
      mobile,
      townCity,
      country,
      postalCode,
      currency,
    },
  });

  await prisma.menteeProfile.upsert({
    where: { userId: session.user.id },
    update: {
      bio,
      skills: { set: skillIds.map((id) => ({ id })) },
      technologies: { set: technologyIds.map((id) => ({ id })) },
    },
    create: {
      userId: session.user.id,
      bio,
      skills: { connect: skillIds.map((id) => ({ id })) },
      technologies: { connect: technologyIds.map((id) => ({ id })) },
    },
  });

  revalidatePath("/mentee/profile");
  revalidatePath("/mentee");
  redirect("/mentee/profile");
}

export async function sendMenteeSupportMessage(formData: FormData) {
  const session = await requireMentee();
  const message = str(formData, "message");
  const subject = str(formData, "subject") || "Mentee support request";
  if (!message) throw new Error("Message is required");

  await prisma.contactMessage.create({
    data: {
      name: `${session.user.firstName} ${session.user.lastName}`,
      email: session.user.email!,
      message: subject ? `${subject}\n\n${message}` : message,
      userId: session.user.id,
    },
  });

  revalidatePath("/mentee/messages");
  redirect("/mentee/messages?sent=1");
}

export async function requestInterviewDetails(formData: FormData) {
  const session = await requireMentee();
  const questionId = str(formData, "questionId");
  const question = await prisma.interviewQuestion.findUnique({
    where: { id: questionId },
    include: { company: true },
  });
  if (!question) throw new Error("Question not found");

  await prisma.contactMessage.create({
    data: {
      name: `${session.user.firstName} ${session.user.lastName}`,
      email: session.user.email!,
      userId: session.user.id,
      message: `Request for more interview details\n\nCompany: ${question.company.name}\nQuestion: ${question.title}\n\nPlease share the full interview notes when convenient.`,
    },
  });

  revalidatePath("/mentee/messages");
  redirect("/mentee/companies?tab=questions&requested=1");
}
