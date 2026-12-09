import type { Coupon, DiscountType, Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type Discountable = {
  discountType?: DiscountType | null;
  discountValue?: number | { toNumber?: () => number } | null;
  discountActive?: boolean | null;
};

function num(value: number | { toNumber?: () => number } | null | undefined) {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  if (typeof value.toNumber === "function") return value.toNumber();
  return Number(value);
}

/** Apply a percent or fixed discount; never goes below 0. */
export function applyDiscount(
  amount: number,
  discount: Discountable | null | undefined,
): number {
  if (!discount || discount.discountActive === false) return Math.max(0, amount);
  const value = num(discount.discountValue);
  if (!discount.discountType || value <= 0) return Math.max(0, amount);
  if (discount.discountType === "PERCENT") {
    return Math.max(0, amount * (1 - Math.min(value, 100) / 100));
  }
  return Math.max(0, amount - value);
}

export function planListPrice(
  plan: Pick<Plan, "monthlyPrice" | "biAnnualPrice" | "isFree">,
  interval: "MONTHLY" | "BI_ANNUAL",
) {
  if (plan.isFree) return 0;
  return interval === "BI_ANNUAL"
    ? num(plan.biAnnualPrice)
    : num(plan.monthlyPrice);
}

export function planEffectivePrice(
  plan: Pick<
    Plan,
    | "monthlyPrice"
    | "biAnnualPrice"
    | "isFree"
    | "discountType"
    | "discountValue"
    | "discountActive"
  >,
  interval: "MONTHLY" | "BI_ANNUAL",
) {
  const list = planListPrice(plan, interval);
  if (plan.isFree) return 0;
  return applyDiscount(list, {
    discountType: plan.discountType,
    discountValue: plan.discountValue,
    discountActive: plan.discountActive,
  });
}

export function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

export type PricedCheckout =
  | { ok: true; amount: number; coupon: Coupon | null }
  | { ok: false; error: string };

export async function priceCheckout(params: {
  plan: Plan;
  interval: "MONTHLY" | "BI_ANNUAL";
  couponCode?: string | null;
  userId?: string | null;
}): Promise<PricedCheckout> {
  let amount = planEffectivePrice(params.plan, params.interval);

  const code = params.couponCode?.trim().toUpperCase();
  if (!code) {
    return { ok: true, amount: roundMoney(amount), coupon: null };
  }

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "That coupon code is not valid." };
  }
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
    return { ok: false, error: "That coupon has expired." };
  }
  if (
    coupon.maxRedemptions != null &&
    coupon.redemptionCount >= coupon.maxRedemptions
  ) {
    return { ok: false, error: "That coupon has reached its redemption limit." };
  }
  if (coupon.planId && coupon.planId !== params.plan.id) {
    return { ok: false, error: "That coupon is not valid for this plan." };
  }
  if (params.userId) {
    const prior = await prisma.couponRedemption.findUnique({
      where: {
        couponId_userId: { couponId: coupon.id, userId: params.userId },
      },
    });
    if (prior) {
      return { ok: false, error: "You have already used that coupon." };
    }
  }

  amount = applyDiscount(amount, {
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountActive: true,
  });

  return { ok: true, amount: roundMoney(amount), coupon };
}

export function parseFeatures(raw: string) {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
