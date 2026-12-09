"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function revalidatePrograms() {
  for (const path of [
    "/admin/programs",
    "/",
    "/features",
    "/mentee/services",
  ]) {
    revalidatePath(path);
  }
}

export async function createProgram(formData: FormData) {
  await requireAdmin();
  const title = str(formData, "title");
  if (!title) redirect("/admin/programs?error=title");

  const slug = slugify(str(formData, "slug") || title);
  const summary = str(formData, "summary") || title;
  const body = str(formData, "body") || summary;
  const duration = str(formData, "duration") || null;
  const isFeatured = formData.get("isFeatured") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);

  await prisma.sessionProgram.create({
    data: {
      title,
      slug,
      summary,
      body,
      duration,
      isFeatured,
      sortOrder,
    },
  });

  revalidatePrograms();
  redirect("/admin/programs?created=1");
}

export async function updateProgram(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) redirect("/admin/programs");

  const slug = slugify(str(formData, "slug") || title);
  const summary = str(formData, "summary") || title;
  const body = str(formData, "body") || summary;
  const duration = str(formData, "duration") || null;
  const isFeatured = formData.get("isFeatured") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);

  await prisma.sessionProgram.update({
    where: { id },
    data: {
      title,
      slug,
      summary,
      body,
      duration,
      isFeatured,
      sortOrder,
    },
  });

  revalidatePrograms();
  redirect("/admin/programs?updated=1");
}

export async function deleteProgram(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (id) {
    await prisma.sessionProgram.delete({ where: { id } });
  }
  revalidatePrograms();
  redirect("/admin/programs?deleted=1");
}
