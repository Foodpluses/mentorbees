"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  defaultHowItWorksConfig,
  saveHowItWorksConfig,
  type HowItWorksConfig,
  type HowItWorksFaq,
  type HowItWorksJourneyItem,
  type HowItWorksPillar,
  type HowItWorksStep,
} from "@/lib/landing/how-it-works-settings";

function str(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function stepsFromForm(
  formData: FormData,
  prefix: string,
  fallback: HowItWorksStep[],
): HowItWorksStep[] {
  return Array.from({ length: 4 }, (_, i) => ({
    num: str(formData, `${prefix}_${i}_num`) || fallback[i]?.num || String(i + 1).padStart(2, "0"),
    title:
      str(formData, `${prefix}_${i}_title`) ||
      fallback[i]?.title ||
      `Step ${i + 1}`,
    body: str(formData, `${prefix}_${i}_body`) || fallback[i]?.body || "",
  }));
}

function journeyFromForm(
  formData: FormData,
  fallback: HowItWorksJourneyItem[],
): HowItWorksJourneyItem[] {
  return Array.from({ length: 4 }, (_, i) => ({
    num: str(formData, `journey_${i}_num`) || fallback[i]?.num || String(i + 1).padStart(2, "0"),
    tag: str(formData, `journey_${i}_tag`) || fallback[i]?.tag || "Stage",
    title:
      str(formData, `journey_${i}_title`) ||
      fallback[i]?.title ||
      `Stage ${i + 1}`,
    body: str(formData, `journey_${i}_body`) || fallback[i]?.body || "",
    image:
      str(formData, `journey_${i}_image`) ||
      fallback[i]?.image ||
      "/brand/photos/session.jpg",
  }));
}

function pillarsFromForm(
  formData: FormData,
  fallback: HowItWorksPillar[],
): HowItWorksPillar[] {
  const icons = new Set(["shield", "calendar", "message", "book"]);
  return Array.from({ length: 4 }, (_, i) => {
    const raw = str(formData, `pillar_${i}_icon`);
    return {
      icon: (icons.has(raw)
        ? raw
        : fallback[i]?.icon || "shield") as HowItWorksPillar["icon"],
      title:
        str(formData, `pillar_${i}_title`) ||
        fallback[i]?.title ||
        `Pillar ${i + 1}`,
      body: str(formData, `pillar_${i}_body`) || fallback[i]?.body || "",
    };
  });
}

function faqsFromForm(
  formData: FormData,
  fallback: HowItWorksFaq[],
): HowItWorksFaq[] {
  const faqs: HowItWorksFaq[] = [];
  for (let i = 0; i < 8; i += 1) {
    const q = str(formData, `faq_${i}_q`);
    const a = str(formData, `faq_${i}_a`);
    if (!q && !a) continue;
    faqs.push({
      q: q || fallback[i]?.q || `Question ${i + 1}`,
      a: a || fallback[i]?.a || "",
    });
  }
  return faqs.length > 0 ? faqs : fallback;
}

export async function saveHowItWorksSettings(formData: FormData) {
  await requireAdmin();
  const d = defaultHowItWorksConfig();

  const storyBullets = [0, 1, 2]
    .map((i) => str(formData, `story_bullet_${i}`))
    .filter(Boolean);

  const config: HowItWorksConfig = {
    heroEyebrow: str(formData, "heroEyebrow") || d.heroEyebrow,
    heroTitleLine1: str(formData, "heroTitleLine1") || d.heroTitleLine1,
    heroTitleLine2: str(formData, "heroTitleLine2") || d.heroTitleLine2,
    heroSubtitle: str(formData, "heroSubtitle") || d.heroSubtitle,
    heroImage: str(formData, "heroImage") || d.heroImage,
    heroSideImage: str(formData, "heroSideImage") || d.heroSideImage,
    heroSideEyebrow: str(formData, "heroSideEyebrow") || d.heroSideEyebrow,
    heroSideTitle: str(formData, "heroSideTitle") || d.heroSideTitle,
    heroCtaMentee: str(formData, "heroCtaMentee") || d.heroCtaMentee,
    heroCtaMentor: str(formData, "heroCtaMentor") || d.heroCtaMentor,

    pathsEyebrow: str(formData, "pathsEyebrow") || d.pathsEyebrow,
    pathsTitle: str(formData, "pathsTitle") || d.pathsTitle,
    pathsSubtitle: str(formData, "pathsSubtitle") || d.pathsSubtitle,
    menteeTabLabel: str(formData, "menteeTabLabel") || d.menteeTabLabel,
    mentorTabLabel: str(formData, "mentorTabLabel") || d.mentorTabLabel,
    menteePanelEyebrow:
      str(formData, "menteePanelEyebrow") || d.menteePanelEyebrow,
    menteePanelTitle: str(formData, "menteePanelTitle") || d.menteePanelTitle,
    menteePanelCta: str(formData, "menteePanelCta") || d.menteePanelCta,
    menteePanelImage: str(formData, "menteePanelImage") || d.menteePanelImage,
    mentorPanelEyebrow:
      str(formData, "mentorPanelEyebrow") || d.mentorPanelEyebrow,
    mentorPanelTitle: str(formData, "mentorPanelTitle") || d.mentorPanelTitle,
    mentorPanelCta: str(formData, "mentorPanelCta") || d.mentorPanelCta,
    mentorPanelImage: str(formData, "mentorPanelImage") || d.mentorPanelImage,
    menteeSteps: stepsFromForm(formData, "mentee", d.menteeSteps),
    mentorSteps: stepsFromForm(formData, "mentor", d.mentorSteps),

    journeyEyebrow: str(formData, "journeyEyebrow") || d.journeyEyebrow,
    journeyTitle: str(formData, "journeyTitle") || d.journeyTitle,
    journeySubtitle: str(formData, "journeySubtitle") || d.journeySubtitle,
    journey: journeyFromForm(formData, d.journey),

    pillarsEyebrow: str(formData, "pillarsEyebrow") || d.pillarsEyebrow,
    pillarsTitle: str(formData, "pillarsTitle") || d.pillarsTitle,
    pillarsCtaLabel: str(formData, "pillarsCtaLabel") || d.pillarsCtaLabel,
    pillars: pillarsFromForm(formData, d.pillars),

    storyImage: str(formData, "storyImage") || d.storyImage,
    storyEyebrow: str(formData, "storyEyebrow") || d.storyEyebrow,
    storyTitle: str(formData, "storyTitle") || d.storyTitle,
    storyBody: str(formData, "storyBody") || d.storyBody,
    storyBullets: storyBullets.length > 0 ? storyBullets : d.storyBullets,

    faqEyebrow: str(formData, "faqEyebrow") || d.faqEyebrow,
    faqTitle: str(formData, "faqTitle") || d.faqTitle,
    faqs: faqsFromForm(formData, d.faqs),

    ctaEyebrow: str(formData, "ctaEyebrow") || d.ctaEyebrow,
    ctaTitle: str(formData, "ctaTitle") || d.ctaTitle,
    ctaBody: str(formData, "ctaBody") || d.ctaBody,
    ctaPrimary: str(formData, "ctaPrimary") || d.ctaPrimary,
    ctaSecondary: str(formData, "ctaSecondary") || d.ctaSecondary,
    ctaTertiary: str(formData, "ctaTertiary") || d.ctaTertiary,
  };

  await saveHowItWorksConfig(config);
  revalidatePath("/how-it-works");
  revalidatePath("/");
  revalidatePath("/admin/settings/how-it-works");
  redirect("/admin/settings/how-it-works?saved=1");
}

export async function resetHowItWorksSettings() {
  await requireAdmin();
  await saveHowItWorksConfig(defaultHowItWorksConfig());
  revalidatePath("/how-it-works");
  revalidatePath("/");
  revalidatePath("/admin/settings/how-it-works");
  redirect("/admin/settings/how-it-works?reset=1");
}
