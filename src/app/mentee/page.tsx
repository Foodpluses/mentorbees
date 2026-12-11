import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  FolderKanban,
  Layers,
  Award,
  UserRound,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { PlanUpgradeButton } from "@/components/billing/PlanUpgradeModal";
import { UpcomingSessionAlert } from "@/components/portal/UpcomingSessionAlert";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

const cards = [
  {
    href: "/mentee/project",
    title: "Project Studio",
    description: "Rehearse live demos with a 3-act rubric and mentor feedback.",
    icon: FolderKanban,
  },
  {
    href: "/mentee/companies",
    title: "Companies",
    description: "Employer directory, sectors, and real interview prompts.",
    icon: Building2,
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
    description: "Session tracks, playbooks, and editorial reading.",
    icon: BookOpen,
  },
  {
    href: "/mentee/posts",
    title: "Posts & Asks",
    description: "Manage open requests and browse community activity.",
    icon: Briefcase,
  },
  {
    href: "/mentee/membership",
    title: "Membership",
    description: "Your active plan, trial window, and billing period.",
    icon: CreditCard,
  },
  {
    href: "/mentee/profile",
    title: "Profile",
    description: "Personal, career, and goal details from registration.",
    icon: UserRound,
  },
  {
    href: "/mentee/archive",
    title: "Archive",
    description: "Completed help requests kept for later reference.",
    icon: Archive,
  },
];

export default async function MenteeDashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const [
    userRecord,
    subscription,
    openPosts,
    companyCount,
    upcomingMeetings,
    nextBooking,
    activePlans,
  ] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { createdAt: true },
      }),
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
      prisma.booking.count({
        where: {
          menteeId: session.user.id,
          status: { in: ["PENDING", "ACCEPTED"] },
          startsAt: { gte: new Date() },
        },
      }),
      prisma.booking.findFirst({
        where: {
          menteeId: session.user.id,
          status: { in: ["PENDING", "ACCEPTED"] },
          endsAt: { gte: new Date() },
        },
        include: {
          mentor: { select: { firstName: true, lastName: true } },
        },
        orderBy: { startsAt: "asc" },
      }),
      prisma.plan.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

  const modalPlans = activePlans.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    monthlyPrice: Number(p.monthlyPrice),
    biAnnualPrice: Number(p.biAnnualPrice),
    currency: p.currency,
    isFree: p.isFree,
    features: p.features,
    badgeLabel: p.badgeLabel,
  }));

  let nextStep = {
    title: "Browse mentors",
    body: "Find a mentor matched to the skills and roles you want to practise.",
    href: "/mentee/mentors",
    cta: "Browse mentors",
  };
  if (!subscription) {
    nextStep = {
      title: "Choose a membership plan",
      body: "Start a trial so live interview sessions and job support unlock.",
      href: "/mentee/pricing",
      cta: "View pricing",
    };
  } else if (openPosts === 0) {
    nextStep = {
      title: "Post a help request",
      body: "Share a user story, assessment, or demo outline for mentor feedback.",
      href: "/mentee/posts/new",
      cta: "Post a job",
    };
  } else if (companyCount > 0) {
    nextStep = {
      title: "Prep with company Q&A",
      body: "Review real interview questions from employers in your target sector.",
      href: "/mentee/companies?tab=questions",
      cta: "Open companies",
    };
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentee Workspace"
        title={
          userRecord?.createdAt &&
          Date.now() - userRecord.createdAt.getTime() < 15 * 60 * 1000
            ? `Welcome to Mentorbees, ${session.user.firstName}`
            : `Welcome back, ${session.user.firstName}`
        }
        subline="Your desk for live sessions, project demos, and company interview intelligence."
        actions={
          <>
            <Link href="/mentee/posts/new" className="btn-secondary">
              Post a job
            </Link>
            <Link
              href="/mentee/mentors"
              className="btn-primary"
              style={{ color: "#ffffff" }}
            >
              Browse mentors
              <ArrowUpRight size={14} />
            </Link>
          </>
        }
      />

      {nextBooking ? (
        <UpcomingSessionAlert
          portal="mentee"
          session={{
            id: nextBooking.id,
            title: nextBooking.title,
            peerName: `${nextBooking.mentor.firstName} ${nextBooking.mentor.lastName}`,
            startsAt: nextBooking.startsAt,
            endsAt: nextBooking.endsAt,
            status: nextBooking.status,
            meetingUrl: nextBooking.meetingUrl,
          }}
        />
      ) : null}

      {/* Signature dark hero card inside warm tray with hairline stats strip */}
      <Tray
        delay={40}
        footer={
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center text-[12px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Open requests</span>
              <span className="font-semibold text-navy tabular-nums">
                {openPosts}
              </span>
              <Link
                href="/mentee/posts"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Manage
              </Link>
            </span>
            <span
              className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block"
              aria-hidden
            />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Upcoming meetings</span>
              <span className="font-semibold text-navy tabular-nums">
                {upcomingMeetings}
              </span>
              <Link
                href="/mentee/meetings"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Schedule
              </Link>
            </span>
            <span
              className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block"
              aria-hidden
            />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Companies indexed</span>
              <span className="font-semibold text-navy tabular-nums">
                {companyCount}
              </span>
              <Link
                href="/mentee/companies"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Explore
              </Link>
            </span>
          </div>
        }
      >
        <div className="mb-hero-card px-6 py-7 sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-white/85">
                <Award size={11.5} className="text-honey" />
                INTERVIEW-READY WORKSPACE
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] leading-[1.12] tracking-[-0.025em] text-white sm:text-[2.1rem]">
                Prepare sharper, ship live demos, and land your next role.
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                Everything you need between mentor sessions — structured project
                rehearsals, company Q&A banks, and direct mentor messaging.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/mentee/mentors"
                className="btn-honey text-[13px]"
              >
                Find a mentor
              </Link>
              <Link
                href="/mentee/project"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
                style={{ color: "#ffffff" }}
              >
                Project Studio
                <ArrowUpRight size={13.5} />
              </Link>
            </div>
          </div>
        </div>
      </Tray>

      {/* Split panels: Recommended next step + Membership */}
      <div className="grid gap-4 md:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Recommended next step"
          caption="Tailored from your current workspace activity."
          badge={<StatusPill tone="warn">Priority</StatusPill>}
          delay={90}
        >
          <div className="flex h-full flex-col justify-between p-5">
            <div>
              <h3 className="font-display text-[1.45rem] leading-tight text-navy">
                {nextStep.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
                {nextStep.body}
              </p>
            </div>
            <div className="mt-5">
              <Link
                href={nextStep.href}
                className="btn-primary text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                {nextStep.cta}
                <ArrowUpRight size={13.5} />
              </Link>
            </div>
          </div>
        </Panel>

        <Panel
          title="Membership"
          caption="Plan status and billing cycle."
          badge={
            subscription ? (
              <StatusPill tone="success">
                {subscription.status.replace("_", " ")}
              </StatusPill>
            ) : (
              <StatusPill tone="neutral">No plan</StatusPill>
            )
          }
          footerLabel="Manage membership"
          footerHref="/mentee/membership"
          delay={130}
        >
          <div className="flex h-full flex-col justify-between p-5">
            <div>
              <p className="font-display text-[1.6rem] leading-tight text-navy">
                {subscription?.plan.name || "Free Explorer"}
              </p>
              <p className="mt-1 text-[13px] text-ink-soft tabular-nums">
                {subscription
                  ? subscription.plan.isFree
                    ? "Trial access active"
                    : `${formatMoney(Number(subscription.plan.monthlyPrice))}/month`
                  : "Join a plan to unlock live mentor bookings."}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <PlanUpgradeButton
                plans={modalPlans}
                currentPlanSlug={subscription?.plan.slug}
                label="Change plan"
                variant="secondary"
              />
              <Link
                href="/mentee/services"
                className="inline-flex items-center gap-1 px-2 text-[12.5px] font-semibold text-ink-soft hover:text-navy"
              >
                See entitlements <ArrowUpRight size={12.5} />
              </Link>
            </div>
          </div>
        </Panel>
      </div>

      {/* Workspace launcher grid */}
      <Panel
        title="Workspace tools"
        caption="Jump directly into any section of your mentee portal."
        delay={170}
      >
        <div className="grid divide-y divide-[#ece9e3] sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href + card.title}
                href={card.href}
                className="group flex flex-col justify-between border-[#ece9e3] p-4 transition hover:bg-[#faf9f7] sm:border-b sm:odd:border-r xl:border-r xl:last:border-r-0"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2f0ec] text-navy transition group-hover:bg-[#141c2c] group-hover:text-white">
                      <Icon size={15} strokeWidth={1.9} />
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-muted/50 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
                    />
                  </div>
                  <h3 className="mt-3.5 text-[13.5px] font-semibold tracking-[-0.01em] text-navy">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                    {card.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
