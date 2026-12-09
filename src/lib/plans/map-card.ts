import type { Plan } from "@prisma/client";
import { planEffectivePrice } from "@/lib/plans/pricing";

function n(value: { toNumber?: () => number } | number | null | undefined) {
  if (value == null) return null;
  if (typeof value === "number") return value;
  if (typeof value.toNumber === "function") return value.toNumber();
  return Number(value);
}

export function mapPlanToPricingCard(plan: Plan) {
  return {
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    description: plan.description,
    monthlyPrice: Number(plan.monthlyPrice),
    biAnnualPrice: Number(plan.biAnnualPrice),
    compareAtMonthly: n(plan.compareAtMonthly),
    compareAtBiAnnual: n(plan.compareAtBiAnnual),
    effectiveMonthlyPrice: planEffectivePrice(plan, "MONTHLY"),
    effectiveBiAnnualPrice: planEffectivePrice(plan, "BI_ANNUAL"),
    currency: plan.currency,
    isFree: plan.isFree,
    features: plan.features,
    sortOrder: plan.sortOrder,
    badgeLabel: plan.badgeLabel,
    discountLabel: plan.discountLabel,
    discountActive: plan.discountActive,
  };
}
