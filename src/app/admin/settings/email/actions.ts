"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import {
  defaultSmtpConfig,
  getSmtpConfig,
  saveSmtpConfig,
  type SmtpConfig,
} from "@/lib/email/settings";
import { sendSmtpTestEmail } from "@/lib/email/send";

function keepOrReplace(incoming: string, existing: string) {
  const v = incoming.trim();
  if (!v) return existing;
  if (v.includes("…")) return existing;
  return v;
}

export async function saveEmailSettings(formData: FormData) {
  await requireAdmin();
  const current = await getSmtpConfig();
  const next: SmtpConfig = defaultSmtpConfig();

  next.enabled = formData.get("enabled") === "on";
  next.host = String(formData.get("host") || "").trim();
  next.port = Number(formData.get("port") || 587);
  next.secure = formData.get("secure") === "on";
  next.user = String(formData.get("user") || "").trim();
  // Admin form shows the saved password (masked in UI via type=password);
  // persist whatever is submitted, falling back to current if cleared.
  next.password = keepOrReplace(
    String(formData.get("password") || ""),
    current.password,
  );
  next.fromName = String(formData.get("fromName") || "Mentorbees").trim();
  next.fromEmail = String(formData.get("fromEmail") || "").trim();

  await saveSmtpConfig(next);
  revalidatePath("/admin/settings");
  revalidatePath("/admin/settings/email");
}

export async function sendTestEmail(formData: FormData) {
  await requireAdmin();
  const to = String(formData.get("to") || "").trim();
  if (!to) throw new Error("Enter a recipient email");
  await sendSmtpTestEmail(to);
  revalidatePath("/admin/settings/email");
}
