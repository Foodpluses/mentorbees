import Link from "next/link";
import {
  Archive,
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  FolderKanban,
  Layers,
  UserRound,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { DashboardHeroBand } from "@/components/illustrations/LearningScenes";

export const dynamic = "force-dynamic";

const cards = [
  {
    href: "/mentee/profile",
    title: "Profile",
    description: "Personal and professional details from registration.",
    icon: UserRound,
  },
  {
    href: "/mentee/membership",
    title: "Membership",
    description: "Your plan, trial window, and billing period.",
    icon: CreditCard,
  },
  {
    href: "/mentee/services",
    title: "Services",
    description: "Interview prep, demos, and support included in your plan.",
    icon: Layers,
  },
  {
    href: "/mentee/resources",
    title: "Resources",
    description: "Session programs, guides, and reading for your next step.",
    icon: BookOpen,
  },
  {
    href: "/mentee/project",
    title: "Project",
    description: "Prepare live project presentations with mentor guidance.",
    icon: FolderKanban,
  },
  {
    href: "/mentee/archive",
    title: "Archive",
    description: "Closed help requests and past posts.",
    icon: Archive,
  },
  {
    href: "/mentee/companies",
    title: "Companies",
    description: "Company directory and interview question bank.",
    icon: Building2,
  },
  {
    href: "/mentee/posts",
    title: "Others",
    description: "Browse community posts and manage your current requests.",
    icon: Briefcase,
  },
];

export default async function MenteeDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [subscription, openPosts, companyCount] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.jobPost.count({
      where: {
        postedById: session.user.id,
        status: { in: ["OPEN", "IN_PROGRESS"] },
      },
    }),
    prisma.company.count(),
  ]);

  let nextStep = {
    title: "Browse mentors",
    body: "Find a mentor matched to the skills you want to practise.",
    href: "/mentee/mentors",
    cta: "Browse mentors",
  };
  if (!subscription) {
    nextStep = {
      title: "Choose a plan",
      body: "Start a trial so interview sessions and job support unlock.",
      href: "/mentee/pricing",
      cta: "View pricing",
    };
  } else if (openPosts === 0) {
    nextStep = {
      title: "Post a help request",
      body: "Share a user story, assessment, or interview task for mentor input.",
      href: "/mentee/posts/new",
      cta: "Post a job",
    };
  } else if (companyCount > 0) {
    nextStep = {
      title: "Prep with company Q&A",
      body: "Review interview questions from companies in your target industries.",
      href: "/mentee/companies?tab=questions",
      cta: "Open companies",
    };
  }

  return (
    <div className="space-y-8">
      <DashboardHeroBand
        title={`Welcome back, ${session.user.firstName}`}
        subtitle="Your workspace for sessions, applications, and company interview prep — illustrated for learning, built for shipping your next role."
        scene="desk"
      >
        <Link
          href="/mentee/mentors"
          className="inline-flex h-10 items-center rounded-md bg-honey px-4 text-[13px] font-semibold text-navy"
        >
          Browse mentors
        </Link>
        <Link
          href="/mentee/posts/new"
          className="inline-flex h-10 items-center rounded-md border border-white/25 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur"
        >
          Post a job
        </Link>
      </DashboardHeroBand>

      <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(12,20,34,0.03)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(12,20,34,0.07)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Next step
          </p>
          <h2 className="mt-2 text-lg font-semibold text-navy">{nextStep.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{nextStep.body}</p>
          <Link
            href={nextStep.href}
            className="mt-4 inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            {nextStep.cta}
          </Link>
        </div>
        <div className="rounded-xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(12,20,34,0.03)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Membership
          </p>
          <p className="mt-2 text-xl font-semibold text-navy">
            {subscription?.plan.name || "No plan yet"}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {subscription
              ? `${subscription.status.replace("_", " ")} · ${
                  subscription.plan.isFree
                    ? "Trial"
                    : `${formatMoney(Number(subscription.plan.monthlyPrice))}/mo`
                }`
              : "Join a plan to unlock sessions."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/mentee/membership"
              className="inline-flex text-[13px] font-semibold text-navy"
            >
              View membership
            </Link>
            <Link
              href="/mentee/pricing"
              className="inline-flex text-[13px] font-semibold text-honey-deep"
            >
              Upgrade
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-navy">Your dashboard</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Jump into the tools that move you closer to interview-ready.
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href + card.title}
                href={card.href}
                className="group rounded-xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:border-navy/20 hover:shadow-[0_12px_30px_rgba(12,20,34,0.06)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#eef1f5] text-navy transition group-hover:bg-navy group-hover:text-white">
                  <Icon size={16} />
                </span>
                <h3 className="mt-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-navy">
                  {card.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                  {card.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
