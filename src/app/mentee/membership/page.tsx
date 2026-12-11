import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, Check, CreditCard, Award } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { PlanUpgradeButton } from "@/components/billing/PlanUpgradeModal";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import {
  EmptyPanel,
  PageHeader,
  Panel,
  StatusPill,
  Tray,
} from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function MenteeMembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string; failed?: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const params = await searchParams;

  const [subscription, activePlans] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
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

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["upgraded"]} />
      </Suspense>

      <PageHeader
        eyebrow="Mentee Workspace · Billing"
        title="Membership"
        subline="Your active tier, renewal schedule, and included coaching benefits."
        actions={
          <>
            <Link href="/mentee/services" className="btn-secondary">
              View services
            </Link>
            <PlanUpgradeButton
              plans={modalPlans}
              currentPlanSlug={subscription?.plan.slug}
              label="Change / upgrade plan"
            />
          </>
        }
      />

      {params.failed ? (
        <div className="rounded-2xl border border-danger/20 bg-[#fbeaea] px-4 py-3 text-[13px] font-medium text-[#8e2929]">
          Payment could not be verified. Try again or contact support.
        </div>
      ) : null}

      {subscription ? (
        <>
          <Tray
            delay={40}
            footer={
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center text-[12px]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-muted">Billing cycle</span>
                  <span className="font-semibold capitalize text-navy">
                    {subscription.interval.replace(/_/g, " ").toLowerCase()}
                  </span>
                </span>
                <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-muted">
                    {subscription.trialEndsAt ? "Trial ends" : "Period ends"}
                  </span>
                  <span className="font-semibold text-navy tabular-nums">
                    {(
                      subscription.trialEndsAt || subscription.currentPeriodEnd
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </span>
                {subscription.provider ? (
                  <>
                    <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-muted">Provider</span>
                      <span className="font-semibold capitalize text-navy">
                        {subscription.provider}
                      </span>
                    </span>
                  </>
                ) : null}
              </div>
            }
          >
            <div className="mb-hero-card px-6 py-7 sm:px-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                    <Award size={12} />
                    Active Membership
                  </p>
                  <h2 className="mt-1.5 font-display text-[2rem] leading-tight text-white">
                    {subscription.plan.name}
                  </h2>
                  <p className="mt-1 text-[13px] text-white/70">
                    Status: {subscription.status.replace(/_/g, " ")}
                  </p>
                </div>
                <div className="flex flex-col items-stretch gap-3 sm:items-end">
                  <div className="rounded-xl border border-white/12 bg-white/[0.06] px-5 py-3.5 text-right backdrop-blur-sm">
                    <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/60">
                      Plan rate
                    </p>
                    <p className="mt-1 font-display text-3xl leading-none text-white tabular-nums">
                      {subscription.plan.isFree
                        ? "Free"
                        : formatMoney(Number(subscription.plan.monthlyPrice))}
                    </p>
                    {!subscription.plan.isFree ? (
                      <p className="mt-1 text-[11px] text-white/60">per month</p>
                    ) : null}
                  </div>
                  <PlanUpgradeButton
                    plans={modalPlans}
                    currentPlanSlug={subscription.plan.slug}
                    label="Change plan"
                    variant="honey"
                    className="w-full sm:w-auto"
                  />
                </div>
              </div>
            </div>
          </Tray>

          <Panel
            title="Included features"
            caption="Everything unlocked under your current plan."
            badge={<StatusPill tone="success">{subscription.status.replace(/_/g, " ")}</StatusPill>}
            footerLabel="Compare all plans"
            footerHref="/mentee/pricing"
            delay={90}
          >
            <div className="grid divide-y divide-[#ece9e3] sm:grid-cols-2 sm:divide-y-0">
              {subscription.plan.features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-2.5 border-[#ece9e3] p-4 text-[13.5px] text-ink-soft sm:border-b sm:odd:border-r"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ed] text-success">
                    <Check size={11.5} strokeWidth={2.5} />
                  </span>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </Panel>
        </>
      ) : (
        <Panel title="No active membership" delay={40}>
          <EmptyPanel
            icon={CreditCard}
            title="You haven’t selected a plan yet"
            description="Choose a starter trial or paid tier to unlock mentor sessions, project demos, and full Q&A access."
            action={
              <Link
                href="/mentee/pricing"
                className="btn-primary text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                View plans
                <ArrowUpRight size={13.5} />
              </Link>
            }
          />
        </Panel>
      )}
    </div>
  );
}
