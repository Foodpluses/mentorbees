"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DiscountType } from "@prisma/client";
import { requireAdmin, slugify } from "@/lib/admin";
import { parseFeatures } from "@/lib/plans/pricing";
import { prisma } from "@/lib/prisma";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function num(formData: FormData, key: string) {
  const raw = String(formData.get(key) ?? "").trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function revalidatePlans() {
  revalidatePath("/admin/plans");
  revalidatePath("/pricing");
  revalidatePath("/mentee/pricing");
  revalidatePath("/mentee/membership");
  revalidatePath("/mentee/services");
}

function discountFields(formData: FormData) {
  const discountActive = formData.get("discountActive") === "on";
  const discountTypeRaw = str(formData, "discountType");
  const discountType =
    discountTypeRaw === "PERCENT" || discountTypeRaw === "FIXED"
      ? (discountTypeRaw as DiscountType)
      : null;
  const discountValue = num(formData, "discountValue");
  return {
    discountActive,
    discountType: discountActive ? discountType : null,
    discountValue: discountActive && discountValue != null ? discountValue : null,
    discountLabel: str(formData, "discountLabel") || null,
  };
}

export async function createPlan(formData: FormData) {
  await requireAdmin();
  const name = str(formData, "name");
  if (!name) redirect("/admin/plans?error=plan");

  const slugBase = str(formData, "slug") || slugify(name);
  let slug = slugBase || `plan-${Date.now()}`;
  const existing = await prisma.plan.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  await prisma.plan.create({
    data: {
      name,
      slug,
      description: str(formData, "description") || "",
      monthlyPrice: num(formData, "monthlyPrice") ?? 0,
      biAnnualPrice: num(formData, "biAnnualPrice") ?? 0,
      compareAtMonthly: num(formData, "compareAtMonthly"),
      compareAtBiAnnual: num(formData, "compareAtBiAnnual"),
      currency: str(formData, "currency") || "GBP",
      isFree: formData.get("isFree") === "on",
      isActive: formData.get("isActive") === "on",
      sortOrder: num(formData, "sortOrder") ?? 0,
      features: parseFeatures(str(formData, "features")),
      interviewSessions: num(formData, "interviewSessions") ?? 1,
      projectSessions: num(formData, "projectSessions") ?? 1,
      assessmentSessions: num(formData, "assessmentSessions") ?? 1,
      jobAppsPerWeek: num(formData, "jobAppsPerWeek") ?? 90,
      accentColor: str(formData, "accentColor") || "#1B2A41",
      badgeLabel: str(formData, "badgeLabel") || null,
      ...discountFields(formData),
    },
  });

  revalidatePlans();
  redirect("/admin/plans?created=1");
}

export async function updatePlan(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) redirect("/admin/plans");

  const name = str(formData, "name");
  const slugRaw = str(formData, "slug");
  const slug = slugRaw || slugify(name) || undefined;

  await prisma.plan.update({
    where: { id },
    data: {
      name,
      ...(slug ? { slug } : {}),
      description: str(formData, "description") || "",
      monthlyPrice: num(formData, "monthlyPrice") ?? 0,
      biAnnualPrice: num(formData, "biAnnualPrice") ?? 0,
      compareAtMonthly: num(formData, "compareAtMonthly"),
      compareAtBiAnnual: num(formData, "compareAtBiAnnual"),
      currency: str(formData, "currency") || "GBP",
      isFree: formData.get("isFree") === "on",
      isActive: formData.get("isActive") === "on",
      sortOrder: num(formData, "sortOrder") ?? 0,
      features: parseFeatures(str(formData, "features")),
      interviewSessions: num(formData, "interviewSessions") ?? 1,
      projectSessions: num(formData, "projectSessions") ?? 1,
      assessmentSessions: num(formData, "assessmentSessions") ?? 1,
      jobAppsPerWeek: num(formData, "jobAppsPerWeek") ?? 90,
      accentColor: str(formData, "accentColor") || "#1B2A41",
      badgeLabel: str(formData, "badgeLabel") || null,
      ...discountFields(formData),
    },
  });

  revalidatePlans();
  redirect(`/admin/plans?saved=${id}`);
}

export async function deletePlan(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) redirect("/admin/plans");

  const [subs, payments] = await Promise.all([
    prisma.subscription.count({ where: { planId: id } }),
    prisma.payment.count({ where: { planId: id } }),
  ]);
  if (subs > 0 || payments > 0) {
    await prisma.plan.update({
      where: { id },
      data: { isActive: false },
    });
    revalidatePlans();
    redirect("/admin/plans?archived=1");
  }

  await prisma.plan.delete({ where: { id } });
  revalidatePlans();
  redirect("/admin/plans?deleted=1");
}

export async function createCoupon(formData: FormData) {
  await requireAdmin();
  const code = str(formData, "code").toUpperCase().replace(/\s+/g, "");
  const discountTypeRaw = str(formData, "discountType");
  const discountType =
    discountTypeRaw === "FIXED" ? DiscountType.FIXED : DiscountType.PERCENT;
  const discountValue = num(formData, "discountValue");
  if (!code || discountValue == null || discountValue <= 0) {
    redirect("/admin/plans?error=coupon");
  }

  const planId = str(formData, "planId") || null;
  const maxRedemptions = num(formData, "maxRedemptions");
  const expiresRaw = str(formData, "expiresAt");
  const expiresAt = expiresRaw ? new Date(`${expiresRaw}T23:59:59.000Z`) : null;

  await prisma.coupon.create({
    data: {
      code,
      description: str(formData, "description") || null,
      discountType,
      discountValue,
      planId,
      maxRedemptions: maxRedemptions && maxRedemptions > 0 ? maxRedemptions : null,
      expiresAt,
      isActive: formData.get("isActive") !== "off",
    },
  });

  revalidatePlans();
  redirect("/admin/plans?coupon=1");
}

export async function updateCoupon(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) redirect("/admin/plans");

  const discountTypeRaw = str(formData, "discountType");
  const discountType =
    discountTypeRaw === "FIXED" ? DiscountType.FIXED : DiscountType.PERCENT;
  const discountValue = num(formData, "discountValue") ?? 0;
  const planId = str(formData, "planId") || null;
  const maxRedemptions = num(formData, "maxRedemptions");
  const expiresRaw = str(formData, "expiresAt");
  const expiresAt = expiresRaw ? new Date(`${expiresRaw}T23:59:59.000Z`) : null;

  await prisma.coupon.update({
    where: { id },
    data: {
      description: str(formData, "description") || null,
      discountType,
      discountValue,
      planId,
      maxRedemptions: maxRedemptions && maxRedemptions > 0 ? maxRedemptions : null,
      expiresAt,
      isActive: formData.get("isActive") === "on",
    },
  });

  revalidatePlans();
  redirect("/admin/plans?couponSaved=1");
}

export async function deleteCoupon(formData: FormData) {
  await requireAdmin();
  const id = str(formData, "id");
  if (!id) redirect("/admin/plans");
  await prisma.coupon.delete({ where: { id } });
  revalidatePlans();
  redirect("/admin/plans?couponDeleted=1");
}
