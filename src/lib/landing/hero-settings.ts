import { prisma } from "@/lib/prisma";

export type HeroSlide = {
  imageUrl: string;
  badge: string;
  title: string;
  caption: string;
};

export type LandingHeroConfig = {
  eyebrow: string;
  headlineLine1: string;
  headlineHighlight: string;
  subtitle: string;
  bottomNote: string;
  intervalSeconds: number;
  slides: HeroSlide[];
};

export const LANDING_HERO_KEY = "landing.hero";

export function defaultLandingHeroConfig(): LandingHeroConfig {
  return {
    eyebrow: "Mentorship, refined",
    headlineLine1: "Achieve your goals.",
    headlineHighlight: "With the right mentor.",
    subtitle:
      "Vetted mentors for interviews, live projects, and career moves — without the noise.",
    bottomNote: "One Zoom call away from real senior guidance.",
    intervalSeconds: 5,
    slides: [
      {
        imageUrl:
          "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=85",
        badge: "1-on-1 Mentoring",
        title: "Real senior engineers & hiring leads",
        caption:
          "Collaborative sessions focused on your exact role, stack, and career transition.",
      },
      {
        imageUrl:
          "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1800&q=85",
        badge: "Interview Prep",
        title: "Mock panels & company question banks",
        caption:
          "Practice real technical and behavioural interviews before the actual call.",
      },
      {
        imageUrl:
          "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1800&q=85",
        badge: "Live Project Demo",
        title: "Architecture & portfolio reviews",
        caption:
          "Present your live project to a senior mentor and sharpen every trade-off.",
      },
      {
        imageUrl:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1800&q=85",
        badge: "Career Strategy",
        title: "Clear roadmaps, zero guesswork",
        caption:
          "Turn scattered advice into a structured 30-60-90 day plan that gets offers.",
      },
      {
        imageUrl:
          "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=85",
        badge: "Hands-On Learning",
        title: "Learn by doing with practitioners",
        caption:
          "Work through real industry scenarios with people who ship every day.",
      },
    ],
  };
}

export async function getLandingHeroConfig(): Promise<LandingHeroConfig> {
  const defaults = defaultLandingHeroConfig();
  const row = await prisma.siteSetting.findUnique({
    where: { key: LANDING_HERO_KEY },
  });
  if (!row?.value) return defaults;
  try {
    const parsed = JSON.parse(row.value) as Partial<LandingHeroConfig>;
    const slides =
      Array.isArray(parsed.slides) && parsed.slides.length > 0
        ? parsed.slides.filter((s) => s && typeof s.imageUrl === "string" && s.imageUrl.trim())
        : defaults.slides;
    return {
      eyebrow: parsed.eyebrow?.trim() || defaults.eyebrow,
      headlineLine1: parsed.headlineLine1?.trim() || defaults.headlineLine1,
      headlineHighlight:
        parsed.headlineHighlight?.trim() || defaults.headlineHighlight,
      subtitle: parsed.subtitle?.trim() || defaults.subtitle,
      bottomNote: parsed.bottomNote?.trim() || defaults.bottomNote,
      intervalSeconds: Math.min(
        20,
        Math.max(3, Number(parsed.intervalSeconds) || defaults.intervalSeconds),
      ),
      slides,
    };
  } catch {
    return defaults;
  }
}

export async function saveLandingHeroConfig(config: LandingHeroConfig) {
  await prisma.siteSetting.upsert({
    where: { key: LANDING_HERO_KEY },
    update: { value: JSON.stringify(config) },
    create: { key: LANDING_HERO_KEY, value: JSON.stringify(config) },
  });
}
