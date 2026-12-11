"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { defaultLegalConfig, saveLegalConfig } from "@/lib/legal/settings";

function str(formData: FormData, key: string, fallback: string) {
  const v = String(formData.get(key) ?? "").trim();
  return v || fallback;
}

export async function saveLegalSettingsAction(formData: FormData) {
  await requireAdmin();
  const defaults = defaultLegalConfig();
  await saveLegalConfig({
    termsTitle: str(formData, "termsTitle", defaults.termsTitle),
    termsEffectiveDate: str(
      formData,
      "termsEffectiveDate",
      defaults.termsEffectiveDate,
    ),
    termsBody: str(formData, "termsBody", defaults.termsBody),
    privacyTitle: str(formData, "privacyTitle", defaults.privacyTitle),
    privacyEffectiveDate: str(
      formData,
      "privacyEffectiveDate",
      defaults.privacyEffectiveDate,
    ),
    privacyBody: str(formData, "privacyBody", defaults.privacyBody),
  });

  revalidatePath("/terms");
  revalidatePath("/privacy");
  revalidatePath("/admin/settings/legal");
  redirect("/admin/settings/legal?saved=1");
}
