"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  defaultLandingProgramsConfig,
  saveLandingProgramsConfig,
} from "@/lib/landing/programs-settings";
import { prisma } from "@/lib/prisma";

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

function lines(form: FormData, key: string) {
  return str(form, key)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function revalidatePrograms(slug?: string) {
  for (const path of [
    "/admin/programs",
    "/",
    "/features",
    "/mentee/services",
    "/mentee/resources",
  ]) {
    revalidatePath(path);
  }
  if (slug) revalidatePath(`/features/${slug}`);
}

function programPayload(formData: FormData) {
  const title = str(formData, "title");
  const slug = slugify(str(formData, "slug") || title);
  return {
    title,
    slug,
    summary: str(formData, "summary") || title,
    body: str(formData, "body") || str(formData, "summary") || title,
    duration: str(formData, "duration") || null,
    eyebrow: str(formData, "eyebrow") || null,
    coverImage: str(formData, "coverImage") || null,
    heroImage: str(formData, "heroImage") || null,
    audience: str(formData, "audience") || null,
    highlights: lines(formData, "highlights"),
    outcomes: lines(formData, "outcomes"),
    ctaLabel: str(formData, "ctaLabel") || null,
    isFeatured: formData.get("isFeatured") === "on",
    sortOrder: Number(formData.get("sortOrder") || 0),
  };
}

export async function saveProgramsSection(formData: FormData) {
  await requireAdmin();
  const defaults = defaultLandingProgramsConfig();
  await saveLandingProgramsConfig({
    eyebrow: str(formData, "eyebrow") || defaults.eyebrow,
    title: str(formData, "title") || defaults.title,
    subtitle: str(formData, "subtitle") || defaults.subtitle,
    ctaLabel: str(formData, "ctaLabel") || defaults.ctaLabel,
    indexEyebrow: str(formData, "indexEyebrow") || defaults.indexEyebrow,
    indexTitle: str(formData, "indexTitle") || defaults.indexTitle,
    indexSubtitle: str(formData, "indexSubtitle") || defaults.indexSubtitle,
  });
  revalidatePrograms();
  redirect("/admin/programs?section=1");
}

export async function createProgram(formData: FormData) {
  await requireAdmin();
  const title = str(formData, "title");
  if (!title) redirect("/admin/programs?error=title");
  const data = programPayload(formData);
  await prisma.sessionProgram.create({ data });
  revalidatePrograms(data.slug);
  redirect("/admin/programs?created=1");
}

export async function updateProgram(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) redirect("/admin/programs");
  const data = programPayload(formData);
  await prisma.sessionProgram.update({ where: { id }, data });
  revalidatePrograms(data.slug);
  redirect("/admin/programs?updated=1");
}

export async function deleteProgram(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    const existing = await prisma.sessionProgram.findUnique({
      where: { id },
      select: { slug: true },
    });
    await prisma.sessionProgram.delete({ where: { id } });
    revalidatePrograms(existing?.slug);
  }
  redirect("/admin/programs?deleted=1");
}
