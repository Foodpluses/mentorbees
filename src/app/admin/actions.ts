"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  JobPostStatus,
  Role,
  SubscriptionInterval,
  SubscriptionStatus,
} from "@prisma/client";
import { requireAdmin, slugify } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function num(formData: FormData, key: string) {
  return Number(formData.get(key) || 0);
}

function revalidateAdmin(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

function finish(paths: string[], redirectTo: string) {
  revalidateAdmin(...paths);
  redirect(redirectTo);
}

/* ─── Users ─────────────────────────────────────────── */

export async function updateUser(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const role = str(formData, "role") as Role;

  await prisma.user.update({
    where: { id },
    data: {
      firstName: str(formData, "firstName"),
      lastName: str(formData, "lastName"),
      email: str(formData, "email").toLowerCase(),
      mobile: str(formData, "mobile") || null,
      townCity: str(formData, "townCity") || null,
      country: str(formData, "country") || null,
      role,
    },
  });

  finish(["/admin/users", "/admin", "/mentors"], "/admin/users");
}

export async function deleteUser(formData: FormData) {
  const session = await requireAdmin();
  const id = str(formData, "id");
  if (id === session.user.id) {
    return;
  }
  await prisma.user.delete({ where: { id } });
  revalidateAdmin("/admin/users", "/admin", "/mentors", "/posts");
}

export async function createUser(formData: FormData) {
  await requireAdmin();
  const role = str(formData, "role") as Role;
  const password = str(formData, "password") || "Password123!";
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      firstName: str(formData, "firstName"),
      lastName: str(formData, "lastName"),
      email: str(formData, "email").toLowerCase(),
      mobile: str(formData, "mobile") || null,
      townCity: str(formData, "townCity") || null,
      country: str(formData, "country") || null,
      role,
      passwordHash,
    },
  });

  if (role === "MENTOR") {
    await prisma.mentorProfile.create({
      data: {
        userId: user.id,
        designation: str(formData, "designation") || "Mentor",
        bio: str(formData, "bio") || "",
        hourlyRate: num(formData, "hourlyRate") || 25,
        yearsExperience: num(formData, "yearsExperience") || 0,
        isApproved: false,
      },
    });
    // Mentors always get a mentee desk for portal switching.
    await prisma.menteeProfile.create({
      data: { userId: user.id, bio: str(formData, "bio") || "" },
    });
    const freemium = await prisma.plan.findUnique({ where: { slug: "freemium" } });
    if (freemium) {
      const trialEnds = new Date();
      trialEnds.setDate(trialEnds.getDate() + 7);
      await prisma.subscription.create({
        data: {
          userId: user.id,
          planId: freemium.id,
          status: "TRIALING",
          trialEndsAt: trialEnds,
          currentPeriodEnd: trialEnds,
        },
      });
    }
  }

  if (role === "MENTEE") {
    await prisma.menteeProfile.create({
      data: { userId: user.id, bio: str(formData, "bio") || "" },
    });
  }

  finish(["/admin/users", "/admin", "/admin/mentors"], "/admin/users");
}

/* ─── Mentors ───────────────────────────────────────── */

export async function updateMentor(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  await prisma.mentorProfile.update({
    where: { id },
    data: {
      designation: str(formData, "designation") || null,
      bio: str(formData, "bio") || null,
      companyWorked: str(formData, "companyWorked") || null,
      availability: str(formData, "availability") || null,
      hourlyRate: num(formData, "hourlyRate"),
      yearsExperience: num(formData, "yearsExperience"),
      isApproved: str(formData, "isApproved") === "true",
      isFeatured: str(formData, "isFeatured") === "true",
      user: {
        update: {
          townCity: str(formData, "townCity") || null,
          country: str(formData, "country") || null,
        },
      },
    },
  });
  finish(["/admin/mentors", "/mentors", "/"], "/admin/mentors");
}

export async function toggleMentorApprove(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const approved = str(formData, "approved") === "true";
  await prisma.mentorProfile.update({
    where: { id },
    data: { isApproved: !approved },
  });
  revalidateAdmin("/admin/mentors", "/mentors", "/");
}

export async function deleteMentor(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const mentor = await prisma.mentorProfile.findUnique({ where: { id } });
  if (!mentor) return;
  await prisma.user.delete({ where: { id: mentor.userId } });
  revalidateAdmin("/admin/mentors", "/admin/users", "/mentors", "/");
}

/* ─── Subscriptions ─────────────────────────────────── */

export async function createSubscription(formData: FormData) {
  await requireAdmin();
  const periodEnd = new Date(str(formData, "currentPeriodEnd") || Date.now());
  await prisma.subscription.create({
    data: {
      userId: str(formData, "userId"),
      planId: str(formData, "planId"),
      status: str(formData, "status") as SubscriptionStatus,
      interval: str(formData, "interval") as SubscriptionInterval,
      currentPeriodEnd: periodEnd,
      trialEndsAt:
        str(formData, "status") === "TRIALING" ? periodEnd : null,
      cancelAtPeriodEnd: str(formData, "cancelAtPeriodEnd") === "true",
    },
  });
  finish(
    ["/admin/subscriptions", "/admin/users", "/admin"],
    "/admin/subscriptions",
  );
}

export async function updateSubscription(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const periodEnd = new Date(str(formData, "currentPeriodEnd"));
  await prisma.subscription.update({
    where: { id },
    data: {
      planId: str(formData, "planId"),
      status: str(formData, "status") as SubscriptionStatus,
      interval: str(formData, "interval") as SubscriptionInterval,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: str(formData, "cancelAtPeriodEnd") === "true",
    },
  });
  finish(
    ["/admin/subscriptions", "/admin/users", "/admin"],
    "/admin/subscriptions",
  );
}

export async function deleteSubscription(formData: FormData) {
  await requireAdmin();
  await prisma.subscription.delete({ where: { id: str(formData, "id") } });
  revalidateAdmin("/admin/subscriptions", "/admin/users", "/admin");
}

/* ─── Job posts ─────────────────────────────────────── */

export async function createJobPost(formData: FormData) {
  const session = await requireAdmin();
  const industryId = str(formData, "industryId");
  await prisma.jobPost.create({
    data: {
      title: str(formData, "title"),
      description: str(formData, "description"),
      status: (str(formData, "status") as JobPostStatus) || "OPEN",
      postedById: str(formData, "postedById") || session.user.id,
      industries: industryId ? { connect: [{ id: industryId }] } : undefined,
    },
  });
  finish(["/admin/posts", "/posts", "/"], "/admin/posts");
}

export async function updateJobPost(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const industryId = str(formData, "industryId");
  await prisma.jobPost.update({
    where: { id },
    data: {
      title: str(formData, "title"),
      description: str(formData, "description"),
      status: str(formData, "status") as JobPostStatus,
      industries: industryId
        ? { set: [{ id: industryId }] }
        : { set: [] },
    },
  });
  finish(["/admin/posts", "/posts", "/"], "/admin/posts");
}

export async function deleteJobPost(formData: FormData) {
  await requireAdmin();
  await prisma.jobPost.delete({ where: { id: str(formData, "id") } });
  revalidateAdmin("/admin/posts", "/posts", "/");
}

/* ─── Blog ──────────────────────────────────────────── */

export async function createBlogPost(formData: FormData) {
  const session = await requireAdmin();
  const title = str(formData, "title");
  const slug = str(formData, "slug") || slugify(title);
  const publish = str(formData, "publish") === "true";

  await prisma.blogPost.create({
    data: {
      title,
      slug,
      excerpt: str(formData, "excerpt"),
      content: str(formData, "content"),
      authorId: session.user.id,
      publishedAt: publish ? new Date() : null,
    },
  });
  finish(["/admin/blog", "/blog"], "/admin/blog");
}

export async function updateBlogPost(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  const publish = str(formData, "publish") === "true";
  const existing = await prisma.blogPost.findUnique({ where: { id } });

  await prisma.blogPost.update({
    where: { id },
    data: {
      title,
      slug: str(formData, "slug") || slugify(title),
      excerpt: str(formData, "excerpt"),
      content: str(formData, "content"),
      publishedAt: publish
        ? existing?.publishedAt || new Date()
        : null,
    },
  });
  finish(["/admin/blog", "/blog"], "/admin/blog");
}

export async function deleteBlogPost(formData: FormData) {
  await requireAdmin();
  await prisma.blogPost.delete({ where: { id: str(formData, "id") } });
  revalidateAdmin("/admin/blog", "/blog");
}

/* ─── Messages ──────────────────────────────────────── */

export async function markMessageRead(formData: FormData) {
  await requireAdmin();
  await prisma.contactMessage.update({
    where: { id: str(formData, "id") },
    data: { isRead: true },
  });
  revalidateAdmin("/admin/messages", "/admin");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id: str(formData, "id") } });
  revalidateAdmin("/admin/messages", "/admin");
}

/* ─── Companies ─────────────────────────────────────── */

export async function createCompany(formData: FormData) {
  await requireAdmin();
  const name = str(formData, "name");
  const slug = slugify(str(formData, "slug") || name);
  await prisma.company.create({
    data: {
      name,
      slug,
      website: str(formData, "website") || null,
      notes: str(formData, "notes") || null,
      industryId: str(formData, "industryId") || null,
    },
  });
  finish(
    ["/admin/companies", "/mentee/companies"],
    "/admin/companies",
  );
}

export async function updateCompany(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const name = str(formData, "name");
  await prisma.company.update({
    where: { id },
    data: {
      name,
      slug: slugify(str(formData, "slug") || name),
      website: str(formData, "website") || null,
      notes: str(formData, "notes") || null,
      industryId: str(formData, "industryId") || null,
    },
  });
  finish(
    ["/admin/companies", "/mentee/companies"],
    "/admin/companies",
  );
}

export async function deleteCompany(formData: FormData) {
  await requireAdmin();
  await prisma.company.delete({ where: { id: str(formData, "id") } });
  revalidateAdmin("/admin/companies", "/mentee/companies");
}

export async function createInterviewQuestion(formData: FormData) {
  await requireAdmin();
  const companyId = str(formData, "companyId");
  const interviewDate = str(formData, "interviewDate");
  await prisma.interviewQuestion.create({
    data: {
      companyId,
      title: str(formData, "title"),
      prompt: str(formData, "prompt"),
      sampleAnswer: str(formData, "sampleAnswer") || null,
      interviewDate: interviewDate ? new Date(interviewDate) : null,
      extraDetailsLocked: formData.get("extraDetailsLocked") === "on",
    },
  });
  finish(
    ["/admin/companies", "/mentee/companies"],
    `/admin/companies?edit=${companyId}`,
  );
}

export async function deleteInterviewQuestion(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const companyId = str(formData, "companyId");
  await prisma.interviewQuestion.delete({ where: { id } });
  revalidateAdmin("/admin/companies", "/mentee/companies");
  if (companyId) {
    redirect(`/admin/companies?edit=${companyId}`);
  }
}

/* ─── Taxonomies ────────────────────────────────────── */

export async function createTaxonomyItem(formData: FormData) {
  await requireAdmin();
  const kind = str(formData, "kind");
  const raw = str(formData, "name");
  const names = Array.from(
    new Set(
      raw
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
  if (names.length === 0) return;
  const data = names.map((name) => ({ name }));
  if (kind === "skill") await prisma.skill.createMany({ data, skipDuplicates: true });
  if (kind === "technology") await prisma.technology.createMany({ data, skipDuplicates: true });
  if (kind === "industry") await prisma.industry.createMany({ data, skipDuplicates: true });
  if (kind === "certification") {
    await prisma.certification.createMany({ data, skipDuplicates: true });
  }
  finish(["/admin/taxonomies", "/register"], `/admin/taxonomies?tab=${kind}`);
}

export async function deleteTaxonomyItem(formData: FormData) {
  await requireAdmin();
  const kind = str(formData, "kind");
  const id = str(formData, "id");
  if (kind === "skill") await prisma.skill.delete({ where: { id } });
  if (kind === "technology") await prisma.technology.delete({ where: { id } });
  if (kind === "industry") await prisma.industry.delete({ where: { id } });
  if (kind === "certification") {
    await prisma.certification.delete({ where: { id } });
  }
  revalidateAdmin("/admin/taxonomies", "/register");
}
