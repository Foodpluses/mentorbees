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
      href: "/pricing",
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
      <section className="overflow-hidden rounded-2xl border border-line bg-navy px-6 py-8 text-white md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-honey">
          Mentorship, refined
        </p>
        <h1 className="mt-2 font-display text-3xl tracking-[-0.02em] md:text-4xl">
          Find your best mentor
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
          Welcome back, {session.user.firstName}. Your workspace for sessions,
          applications, and company interview prep.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/mentee/mentors"
            className="inline-flex h-10 items-center rounded-md bg-white px-4 text-[13px] font-semibold text-navy"
          >
            Browse mentors
          </Link>
          <Link
            href="/mentee/posts/new"
            className="inline-flex h-10 items-center rounded-md border border-white/25 px-4 text-[13px] font-semibold text-white"
          >
            Post a job
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-line bg-white p-5">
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
        <div className="rounded-xl border border-line bg-white p-5">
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
          <Link
            href="/mentee/membership"
            className="mt-4 inline-flex text-[13px] font-semibold text-navy"
          >
            View membership
          </Link>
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
                className="group rounded-xl border border-line bg-white p-5 transition hover:border-navy/20 hover:shadow-[0_12px_30px_rgba(12,20,34,0.06)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#eef1f5] text-navy">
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
