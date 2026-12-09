"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  defaultLandingHeroConfig,
  saveLandingHeroConfig,
  type HeroSlide,
} from "@/lib/landing/hero-settings";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

export async function saveLandingHeroSettings(formData: FormData) {
  await requireAdmin();

  const slides: HeroSlide[] = [];
  for (let i = 0; i < 5; i += 1) {
    const imageUrl = str(formData, `slide_${i}_imageUrl`);
    const badge = str(formData, `slide_${i}_badge`);
    const title = str(formData, `slide_${i}_title`);
    const caption = str(formData, `slide_${i}_caption`);
    if (imageUrl) {
      slides.push({
        imageUrl,
        badge: badge || `Slide ${i + 1}`,
        title: title || "Mentoring on Mentorbees",
        caption,
      });
    }
  }

  const defaults = defaultLandingHeroConfig();
  await saveLandingHeroConfig({
    eyebrow: str(formData, "eyebrow") || defaults.eyebrow,
    headlineLine1: str(formData, "headlineLine1") || defaults.headlineLine1,
    headlineHighlight:
      str(formData, "headlineHighlight") || defaults.headlineHighlight,
    subtitle: str(formData, "subtitle") || defaults.subtitle,
    bottomNote: str(formData, "bottomNote") || defaults.bottomNote,
    intervalSeconds: Math.min(
      20,
      Math.max(3, Number(formData.get("intervalSeconds") || 5)),
    ),
    slides: slides.length > 0 ? slides : defaults.slides,
  });

  revalidatePath("/");
  revalidatePath("/admin/settings/landing");
  redirect("/admin/settings/landing?saved=1");
}

export async function resetLandingHeroSettings() {
  await requireAdmin();
  await saveLandingHeroConfig(defaultLandingHeroConfig());
  revalidatePath("/");
  revalidatePath("/admin/settings/landing");
  redirect("/admin/settings/landing?reset=1");
}
