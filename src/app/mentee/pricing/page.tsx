import { PricingPlans } from "@/components/billing/PricingPlans";
import { auth } from "@/lib/auth";
import { getPaymentsAvailability } from "@/lib/payments/provider";
import { mapPlanToPricingCard } from "@/lib/plans/map-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MenteePricingPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const [plans, subscription, payments] = await Promise.all([
    prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    session?.user
      ? prisma.subscription.findFirst({
          where: { userId: session.user.id },
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        })
      : null,
    getPaymentsAvailability(),
  ]);

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
          Membership
        </p>
        <h1 className="mt-2 font-display text-3xl text-navy md:text-4xl">
          Plans & upgrade
        </h1>
        <p className="mt-2 max-w-xl text-sm text-ink-soft">
          Your active plan is highlighted. Choose a plan to continue — paid upgrades
          check out securely in USD. Optional coupon codes apply at checkout.
        </p>
      </div>

      {params.cancelled ? (
        <p className="rounded-md border border-line bg-white px-4 py-3 text-sm text-ink-soft">
          Checkout cancelled — your current plan is unchanged.
        </p>
      ) : null}

      <PricingPlans
        plans={plans.map(mapPlanToPricingCard)}
        currentPlanSlug={subscription?.plan.slug}
        currentSortOrder={subscription?.plan.sortOrder}
        loggedIn
        paymentsReady={payments.ready}
      />
    </div>
  );
}
