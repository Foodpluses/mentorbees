import { prisma } from "@/lib/prisma";

export type LandingProgramsSectionConfig = {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  indexEyebrow: string;
  indexTitle: string;
  indexSubtitle: string;
};

export const LANDING_PROGRAMS_KEY = "landing.programs";

export function defaultLandingProgramsConfig(): LandingProgramsSectionConfig {
  return {
    eyebrow: "Structured Programs",
    title: "What you get",
    subtitle: "Focused sessions designed for real interviews and real work.",
    ctaLabel: "Explore all programs",
    indexEyebrow: "Curated Coaching Tracks",
    indexTitle: "Mentoring programs",
    indexSubtitle:
      "Interview practice, live project rehearsals, technical assessments, and application support — structured for measurable outcomes.",
  };
}

export async function getLandingProgramsConfig(): Promise<LandingProgramsSectionConfig> {
  const defaults = defaultLandingProgramsConfig();
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: LANDING_PROGRAMS_KEY },
    });
    if (!row?.value) return defaults;
    const parsed = JSON.parse(row.value) as Partial<LandingProgramsSectionConfig>;
    return {
      eyebrow: parsed.eyebrow?.trim() || defaults.eyebrow,
      title: parsed.title?.trim() || defaults.title,
      subtitle: parsed.subtitle?.trim() || defaults.subtitle,
      ctaLabel: parsed.ctaLabel?.trim() || defaults.ctaLabel,
      indexEyebrow: parsed.indexEyebrow?.trim() || defaults.indexEyebrow,
      indexTitle: parsed.indexTitle?.trim() || defaults.indexTitle,
      indexSubtitle: parsed.indexSubtitle?.trim() || defaults.indexSubtitle,
    };
  } catch {
    return defaults;
  }
}

export async function saveLandingProgramsConfig(
  next: LandingProgramsSectionConfig,
) {
  await prisma.siteSetting.upsert({
    where: { key: LANDING_PROGRAMS_KEY },
    update: { value: JSON.stringify(next) },
    create: { key: LANDING_PROGRAMS_KEY, value: JSON.stringify(next) },
  });
}
