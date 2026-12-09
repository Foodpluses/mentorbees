import { redirect } from "next/navigation";
import { PricingPlans } from "@/components/billing/PricingPlans";
import { auth } from "@/lib/auth";
import { mapPlanToPricingCard } from "@/lib/plans/map-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const session = await auth();
  if (
    session?.user?.role === "MENTEE" ||
    session?.user?.role === "ADMIN" ||
    session?.user?.hasMentee
  ) {
    redirect("/mentee/pricing");
  }

  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="bg-[#f7f8fa] pb-24">
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center md:px-8 md:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            Membership
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-[-0.02em] text-navy md:text-5xl">
            Pricing
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">
            Start free for 7 days, then pick the plan that fits your next step.
            Checkout is charged in USD via Stripe or Paystack.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <PricingPlans
          plans={plans.map(mapPlanToPricingCard)}
          loggedIn={false}
        />
      </div>

      <p className="mx-auto mt-10 max-w-lg px-5 text-center text-[13px] text-muted md:px-8">
        Cancel anytime during your trial. Plans renew automatically unless you
        turn auto-renew off.
      </p>
    </div>
  );
}
