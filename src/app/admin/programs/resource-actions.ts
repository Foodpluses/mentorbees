"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { RESOURCE_KINDS } from "@/lib/program-resources";
import { prisma } from "@/lib/prisma";

function str(form: FormData, key: string) {
  return String(form.get(key) || "").trim();
}

function revalidate(slug?: string | null) {
  revalidatePath("/admin/programs");
  revalidatePath("/features");
  revalidatePath("/mentee/resources");
  revalidatePath("/mentee/services");
  if (slug) revalidatePath(`/features/${slug}`);
}

function safeUrl(value: string) {
  if (!value) return null;
  if (value.startsWith("/uploads/") || value.startsWith("/brand/")) return value;
  try {
    const u = new URL(value);
    if (u.protocol === "https:" || u.protocol === "http:") return value;
  } catch {
    return null;
  }
  return null;
}

export async function saveProgramResource(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  const programId = str(formData, "programId");
  const title = str(formData, "title");
  if (!programId || !title) return;

  const program = await prisma.sessionProgram.findUnique({
    where: { id: programId },
    select: { slug: true },
  });
  if (!program) return;

  const kindRaw = str(formData, "kind");
  const kind = RESOURCE_KINDS.some((k) => k.value === kindRaw) ? kindRaw : "link";
  const visibility = str(formData, "visibility") === "public" ? "public" : "members";
  const accessMode = str(formData, "accessMode") === "download" ? "download" : "view";
  const sizeRaw = Number(str(formData, "sizeBytes"));

  const data = {
    programId,
    title,
    kind,
    url: safeUrl(str(formData, "url")),
    fileName: str(formData, "fileName") || null,
    mimeType: str(formData, "mimeType") || null,
    sizeBytes: Number.isFinite(sizeRaw) && sizeRaw > 0 ? Math.round(sizeRaw) : null,
    notes: str(formData, "notes") || null,
    sessionLabel: str(formData, "sessionLabel") || null,
    accessMode,
    visibility,
    published: formData.get("published") === "on",
    sortOrder: Number(str(formData, "sortOrder") || 0) || 0,
  };

  if (id) {
    await prisma.programResource.updateMany({
      where: { id, programId },
      data,
    });
  } else {
    await prisma.programResource.create({ data });
  }
  revalidate(program.slug);
}

export async function deleteProgramResource(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) return;
  const existing = await prisma.programResource.findUnique({
    where: { id },
    include: { program: { select: { slug: true } } },
  });
  if (!existing) return;
  await prisma.programResource.delete({ where: { id } });
  revalidate(existing.program.slug);
}
