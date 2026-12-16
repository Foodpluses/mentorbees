import { prisma } from "@/lib/prisma";

export type HowItWorksStep = {
  num: string;
  title: string;
  body: string;
};

export type HowItWorksJourneyItem = {
  num: string;
  tag: string;
  title: string;
  body: string;
  image: string;
};

export type HowItWorksPillar = {
  icon: "shield" | "calendar" | "message" | "book";
  title: string;
  body: string;
};

export type HowItWorksFaq = {
  q: string;
  a: string;
};

export type HowItWorksConfig = {
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroImage: string;
  heroSideImage: string;
  heroSideEyebrow: string;
  heroSideTitle: string;
  heroCtaMentee: string;
  heroCtaMentor: string;

  pathsEyebrow: string;
  pathsTitle: string;
  pathsSubtitle: string;
  menteeTabLabel: string;
  mentorTabLabel: string;
  menteePanelEyebrow: string;
  menteePanelTitle: string;
  menteePanelCta: string;
  menteePanelImage: string;
  mentorPanelEyebrow: string;
  mentorPanelTitle: string;
  mentorPanelCta: string;
  mentorPanelImage: string;
  menteeSteps: HowItWorksStep[];
  mentorSteps: HowItWorksStep[];

  journeyEyebrow: string;
  journeyTitle: string;
  journeySubtitle: string;
  journey: HowItWorksJourneyItem[];

  pillarsEyebrow: string;
  pillarsTitle: string;
  pillarsCtaLabel: string;
  pillars: HowItWorksPillar[];

  storyImage: string;
  storyEyebrow: string;
  storyTitle: string;
  storyBody: string;
  storyBullets: string[];

  faqEyebrow: string;
  faqTitle: string;
  faqs: HowItWorksFaq[];

  ctaEyebrow: string;
  ctaTitle: string;
  ctaBody: string;
  ctaPrimary: string;
  ctaSecondary: string;
  ctaTertiary: string;
};

export const HOW_IT_WORKS_KEY = "landing.howItWorks";

export function defaultHowItWorksConfig(): HowItWorksConfig {
  return {
    heroEyebrow: "4-step path",
    heroTitleLine1: "From first sign-in",
    heroTitleLine2: "to interview-ready.",
    heroSubtitle:
      "Mentorbees is a structured mentoring marketplace — match with vetted practitioners, book plan-aware sessions, and keep every conversation protected on the platform.",
    heroImage: "/brand/photos/hero.jpg",
    heroSideImage: "/brand/photos/session-2.jpg",
    heroSideEyebrow: "Live mentoring",
    heroSideTitle: "One Zoom call away from senior guidance",
    heroCtaMentee: "I need a mentor",
    heroCtaMentor: "Become a mentor",

    pathsEyebrow: "Choose your path",
    pathsTitle: "Two sides of the same desk",
    pathsSubtitle:
      "Whether you need guidance or you give it, the workflow is clear — and everything stays inside Mentorbees.",
    menteeTabLabel: "I’m a mentee",
    mentorTabLabel: "I’m a mentor",
    menteePanelEyebrow: "For mentees",
    menteePanelTitle: "Book practice that matches your next interview",
    menteePanelCta: "Start free trial",
    menteePanelImage: "/brand/photos/session.jpg",
    mentorPanelEyebrow: "For mentors",
    mentorPanelTitle: "Share expertise and grow a verified reputation",
    mentorPanelCta: "Apply as mentor",
    mentorPanelImage: "/brand/photos/mentor.jpg",
    menteeSteps: [
      {
        num: "01",
        title: "Create your mentee desk",
        body: "Start a free 7-day trial, set your skills and goals, and unlock the mentor directory.",
      },
      {
        num: "02",
        title: "Choose a plan & mentor",
        body: "Match by specialty, technology, rating, and rate — then request a session against your plan slots.",
      },
      {
        num: "03",
        title: "Meet live & share materials",
        body: "Confirm the booking, join the Zoom call, and keep notes or links inside the protected session thread.",
      },
      {
        num: "04",
        title: "Practice, apply, improve",
        body: "Use interview banks, application assist, and reviews to turn each session into a sharper next attempt.",
      },
    ],
    mentorSteps: [
      {
        num: "01",
        title: "Apply as a mentor",
        body: "Share your experience, rate, skills, and weekly availability. Ops reviews and approves your profile.",
      },
      {
        num: "02",
        title: "Publish your public card",
        body: "Complete bio, certifications, and schedule so mentees can discover and book you with confidence.",
      },
      {
        num: "03",
        title: "Confirm sessions & deliver",
        body: "Accept booking requests, attach meeting links, run the session, and share materials in-platform.",
      },
      {
        num: "04",
        title: "Build reputation & earn",
        body: "Collect verified star reviews, stay featured with fast responses, and track payouts from completed work.",
      },
    ],

    journeyEyebrow: "Shared marketplace flow",
    journeyTitle: "How Mentorbees works end to end",
    journeySubtitle:
      "Four stages from account creation to confident applications — designed for real interviews and real work.",
    journey: [
      {
        num: "01",
        tag: "Onboarding",
        title: "Create your account",
        body: "Join as a mentee for a free trial, or apply as a mentor with skills, hourly rate, and weekly availability.",
        image: "/brand/photos/session.jpg",
      },
      {
        num: "02",
        tag: "Matching",
        title: "Choose a plan & mentor",
        body: "Pick Freemium through Optimum, then browse vetted mentors by skill, technology, industry, and rating.",
        image: "/brand/photos/mentor.jpg",
      },
      {
        num: "03",
        tag: "Live sessions",
        title: "Book sessions & rehearsals",
        body: "Run mock interviews, live project demos, assessment prep, and 1-on-1 coaching with practising specialists.",
        image: "/brand/photos/session-2.jpg",
      },
      {
        num: "04",
        tag: "Execution",
        title: "Apply with confidence",
        body: "Pair application support with company-specific interview banks to turn focused practice into real offers.",
        image: "/brand/photos/session-3.jpg",
      },
    ],

    pillarsEyebrow: "Built for trust",
    pillarsTitle: "What makes the experience work",
    pillarsCtaLabel: "Explore programs",
    pillars: [
      {
        icon: "shield",
        title: "Protected mentoring",
        body: "Chat stays inside Mentorbees with smart contact-sharing filters so relationships stay professional.",
      },
      {
        icon: "calendar",
        title: "Plan-aware booking",
        body: "Session allowances follow your membership. Mentors confirm slots and attach meeting links in one flow.",
      },
      {
        icon: "message",
        title: "Materials & follow-up",
        body: "Share links and notes on each booking so prep and feedback don’t disappear after the call.",
      },
      {
        icon: "book",
        title: "Structured tracks",
        body: "Interview Q&A, live demos, assessment prep, coaching, and application assist — clear outcomes per format.",
      },
    ],

    storyImage: "/brand/photos/pricing.jpg",
    storyEyebrow: "Peace of mind",
    storyTitle: "Advice is always one Zoom call away",
    storyBody:
      "Book against your plan, meet on your schedule, and keep materials with the session — so progress compounds week to week.",
    storyBullets: [
      "Verified mentors with public star ratings",
      "Protected chat and booking materials",
      "Clear session tracks for interviews and demos",
    ],

    faqEyebrow: "Questions",
    faqTitle: "Frequently asked",
    faqs: [
      {
        q: "Do I need a paid plan to start?",
        a: "Mentees get a free 7-day Freemium trial with limited session capacity. Upgrade anytime from Membership when you need more slots.",
      },
      {
        q: "How are mentors vetted?",
        a: "Mentors apply with experience, skills, and availability. An admin reviews and approves profiles before they appear in the public directory.",
      },
      {
        q: "Can I message a mentor before booking?",
        a: "Yes. Start a conversation from a mentor’s profile. Contact details stay on-platform so mentoring stays safe and focused.",
      },
      {
        q: "What happens after I request a session?",
        a: "The mentor reviews the request, accepts or declines, and can attach a meeting URL. You’ll see upcoming sessions on your dashboard banner.",
      },
      {
        q: "How do reviews work?",
        a: "After a completed session, mentees leave a 1–5 star rating and optional comment. Ratings appear on browse cards, detail pages, and the mentor’s profile.",
      },
    ],

    ctaEyebrow: "Start today",
    ctaTitle: "Ready when you are",
    ctaBody:
      "Create your workspace in under two minutes, pick a track, and book your first mentor session.",
    ctaPrimary: "I need a mentor",
    ctaSecondary: "View pricing",
    ctaTertiary: "Browse mentors",
  };
}

function asSteps(
  raw: unknown,
  fallback: HowItWorksStep[],
  count: number,
): HowItWorksStep[] {
  if (!Array.isArray(raw)) return fallback;
  const mapped = raw
    .filter((s): s is HowItWorksStep => Boolean(s && typeof s === "object"))
    .map((s, i) => ({
      num: String(s.num || fallback[i]?.num || String(i + 1).padStart(2, "0")),
      title: String(s.title || "").trim() || fallback[i]?.title || `Step ${i + 1}`,
      body: String(s.body || "").trim() || fallback[i]?.body || "",
    }));
  while (mapped.length < count) {
    mapped.push(fallback[mapped.length] || { num: String(mapped.length + 1).padStart(2, "0"), title: "", body: "" });
  }
  return mapped.slice(0, count);
}

function asJourney(
  raw: unknown,
  fallback: HowItWorksJourneyItem[],
): HowItWorksJourneyItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw
    .filter((s): s is HowItWorksJourneyItem => Boolean(s && typeof s === "object"))
    .map((s, i) => ({
      num: String(s.num || fallback[i]?.num || String(i + 1).padStart(2, "0")),
      tag: String(s.tag || "").trim() || fallback[i]?.tag || "Stage",
      title: String(s.title || "").trim() || fallback[i]?.title || `Stage ${i + 1}`,
      body: String(s.body || "").trim() || fallback[i]?.body || "",
      image: String(s.image || "").trim() || fallback[i]?.image || "/brand/photos/session.jpg",
    }))
    .slice(0, 4);
}

function asPillars(
  raw: unknown,
  fallback: HowItWorksPillar[],
): HowItWorksPillar[] {
  const icons = new Set(["shield", "calendar", "message", "book"]);
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw
    .filter((s): s is HowItWorksPillar => Boolean(s && typeof s === "object"))
    .map((s, i) => ({
      icon: (icons.has(String(s.icon))
        ? s.icon
        : fallback[i]?.icon || "shield") as HowItWorksPillar["icon"],
      title: String(s.title || "").trim() || fallback[i]?.title || `Pillar ${i + 1}`,
      body: String(s.body || "").trim() || fallback[i]?.body || "",
    }))
    .slice(0, 4);
}

function asFaqs(raw: unknown, fallback: HowItWorksFaq[]): HowItWorksFaq[] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  return raw
    .filter((s): s is HowItWorksFaq => Boolean(s && typeof s === "object"))
    .map((s, i) => ({
      q: String(s.q || "").trim() || fallback[i]?.q || `Question ${i + 1}`,
      a: String(s.a || "").trim() || fallback[i]?.a || "",
    }))
    .slice(0, 8);
}

export async function getHowItWorksConfig(): Promise<HowItWorksConfig> {
  const defaults = defaultHowItWorksConfig();
  try {
    const row = await prisma.siteSetting.findUnique({
      where: { key: HOW_IT_WORKS_KEY },
    });
    if (!row?.value) return defaults;
    const p = JSON.parse(row.value) as Partial<HowItWorksConfig>;
    const str = (v: unknown, fb: string) =>
      typeof v === "string" && v.trim() ? v.trim() : fb;
    return {
      ...defaults,
      ...Object.fromEntries(
        Object.keys(defaults).map((key) => {
          const k = key as keyof HowItWorksConfig;
          if (
            k === "menteeSteps" ||
            k === "mentorSteps" ||
            k === "journey" ||
            k === "pillars" ||
            k === "faqs" ||
            k === "storyBullets"
          ) {
            return [k, defaults[k]];
          }
          return [k, str(p[k], defaults[k] as string)];
        }),
      ),
      menteeSteps: asSteps(p.menteeSteps, defaults.menteeSteps, 4),
      mentorSteps: asSteps(p.mentorSteps, defaults.mentorSteps, 4),
      journey: asJourney(p.journey, defaults.journey),
      pillars: asPillars(p.pillars, defaults.pillars),
      faqs: asFaqs(p.faqs, defaults.faqs),
      storyBullets: Array.isArray(p.storyBullets)
        ? p.storyBullets.map(String).map((s) => s.trim()).filter(Boolean)
        : defaults.storyBullets,
    } as HowItWorksConfig;
  } catch {
    return defaults;
  }
}

export async function saveHowItWorksConfig(config: HowItWorksConfig) {
  await prisma.siteSetting.upsert({
    where: { key: HOW_IT_WORKS_KEY },
    update: { value: JSON.stringify(config) },
    create: { key: HOW_IT_WORKS_KEY, value: JSON.stringify(config) },
  });
}
