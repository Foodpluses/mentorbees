"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import {
  defaultAppConfig,
  saveAppConfig,
  type AppConfig,
} from "@/lib/email/settings";

export async function saveAppSettings(formData: FormData) {
  await requireAdmin();
  const next: AppConfig = defaultAppConfig();
  next.otpEnabled = formData.get("otpEnabled") === "on";
  next.otpTtlMinutes = Math.max(
    3,
    Math.min(60, Number(formData.get("otpTtlMinutes") || 10)),
  );
  next.supportEmail = String(formData.get("supportEmail") || "").trim();
  next.siteName = String(formData.get("siteName") || "Mentorbees").trim();
  next.mentorOnboardingNotifyEmail = String(
    formData.get("mentorOnboardingNotifyEmail") || "",
  )
    .trim()
    .toLowerCase();
  await saveAppConfig(next);
  revalidatePath("/admin/settings");
}
