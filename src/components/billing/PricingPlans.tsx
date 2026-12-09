"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export type PricingPlanCard = {
  id: string;
  slug: string;
  name: string;
  description: string;
  monthlyPrice: number;
  biAnnualPrice: number;
  compareAtMonthly?: number | null;
  compareAtBiAnnual?: number | null;
  effectiveMonthlyPrice: number;
  effectiveBiAnnualPrice: number;
  currency: string;
  isFree: boolean;
  features: string[];
  sortOrder: number;
  badgeLabel?: string | null;
  discountLabel?: string | null;
  discountActive?: boolean;
};

type Props = {
  plans: PricingPlanCard[];
  currentPlanSlug?: string | null;
  currentSortOrder?: number | null;
  loggedIn?: boolean;
  /** When false, paid upgrades are blocked with a user-safe notice (no admin details). */
  paymentsReady?: boolean;
};

function formatPrice(amount: number, currency: string, free: boolean) {
  if (free) return "Free";
  const symbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";
  return `${symbol}${amount.toFixed(2)}`;
}

export function PricingPlans({
  plans,
  currentPlanSlug,
  currentSortOrder,
  loggedIn,
  paymentsReady = true,
}: Props) {
  const toast = useToast();
  const [interval, setInterval] = useState<"monthly" | "biAnnual">("monthly");
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");

  const sorted = useMemo(
    () => [...plans].sort((a, b) => a.sortOrder - b.sortOrder),
    [plans],
  );

  async function startCheckout(plan: PricingPlanCard) {
    setError(null);
    if (!plan.isFree && !paymentsReady) {
      const msg =
        "Checkout is temporarily unavailable. Please try again later or contact support.";
      setError(msg);
      toast.error("Checkout unavailable");
      return;
    }
    setBusySlug(plan.slug);
    toast.info(plan.isFree ? "Switching plan…" : "Opening checkout…");
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: plan.slug,
          interval: interval === "monthly" ? "MONTHLY" : "BI_ANNUAL",
          couponCode: couponCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        redirectUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.redirectUrl) {
        throw new Error(
          data.error ||
            "We couldn’t start checkout right now. Please try again in a moment.",
        );
      }
      toast.success(plan.isFree ? "Plan updated" : "Redirecting to payment");
      window.location.href = data.redirectUrl;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "We couldn’t start checkout right now. Please try again in a moment.";
      setError(message);
      toast.error("Checkout failed", message);
      setBusySlug(null);
    }
  }

  function ctaFor(plan: PricingPlanCard) {
    if (!loggedIn) {
      return {
        label: "Select plan",
        href: `/register?role=mentee&plan=${plan.slug}`,
        kind: "link" as const,
      };
    }
    if (currentPlanSlug === plan.slug) {
      return { label: "Current plan", kind: "current" as const };
    }
    const isUpgrade =
      currentSortOrder == null || plan.sortOrder > currentSortOrder;
    const isDowngrade =
      currentSortOrder != null && plan.sortOrder < currentSortOrder;
    return {
      label: plan.isFree
        ? "Switch"
        : isUpgrade
          ? "Upgrade"
          : isDowngrade
            ? "Downgrade"
            : "Switch",
      kind: "action" as const,
      confirmDowngrade: isDowngrade && !plan.isFree,
    };
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-4">
        <div className="inline-flex rounded-md border border-line bg-[#f7f8fa] p-1">
          <button
            type="button"
            onClick={() => setInterval("monthly")}
            className={`rounded-[5px] px-5 py-2 text-[13px] font-semibold transition ${
              interval === "monthly"
                ? "bg-white text-navy shadow-[0_1px_3px_rgba(12,20,34,0.08)]"
                : "text-ink-soft hover:text-navy"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval("biAnnual")}
            className={`rounded-[5px] px-5 py-2 text-[13px] font-semibold transition ${
              interval === "biAnnual"
                ? "bg-white text-navy shadow-[0_1px_3px_rgba(12,20,34,0.08)]"
                : "text-ink-soft hover:text-navy"
            }`}
          >
            Bi-annual
          </button>
        </div>

        {loggedIn ? (
          <label className="flex w-full max-w-sm flex-col gap-1.5 text-left">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              Coupon code
            </span>
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Optional"
              className="h-10 rounded-md border border-line bg-white px-3 text-sm text-navy outline-none focus:border-navy/30"
            />
          </label>
        ) : null}
      </div>

      {loggedIn && !paymentsReady ? (
        <p className="mx-auto mt-6 max-w-xl rounded-md border border-line bg-white px-4 py-3 text-center text-sm text-ink-soft">
          Paid upgrades are temporarily unavailable. You can still switch to a free plan, or contact support for help.
        </p>
      ) : null}

      {error ? (
        <p className="mx-auto mt-6 max-w-xl rounded-md border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <section className="mx-auto grid max-w-6xl gap-5 px-0 pt-10 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
        {sorted.map((plan) => {
          const featured = Boolean(plan.badgeLabel) || plan.slug === "premium";
          const list =
            interval === "monthly" ? plan.monthlyPrice : plan.biAnnualPrice;
          const effective =
            interval === "monthly"
              ? plan.effectiveMonthlyPrice
              : plan.effectiveBiAnnualPrice;
          const compareAt =
            interval === "monthly"
              ? plan.compareAtMonthly
              : plan.compareAtBiAnnual;
          const showCompare =
            !plan.isFree &&
            ((compareAt != null && compareAt > effective) ||
              (plan.discountActive && list > effective));
          const compareValue =
            compareAt != null && compareAt > effective ? compareAt : list;
          const price = formatPrice(effective, plan.currency, plan.isFree);
          const cadence = plan.isFree
            ? "7-day trial"
            : interval === "monthly"
              ? "/ month"
              : "/ 6 months";
          const cta = ctaFor(plan);
          const isCurrent = currentPlanSlug === plan.slug;
          const badge = isCurrent
            ? "Active"
            : plan.badgeLabel || (plan.slug === "premium" ? "Popular" : null);

          return (
            <article
              key={plan.slug}
              className={`relative flex h-full flex-col rounded-xl border bg-white px-6 pb-6 pt-7 transition duration-200 ${
                isCurrent
                  ? "border-honey/50 shadow-[0_16px_40px_rgba(201,162,39,0.12)] ring-1 ring-honey/20"
                  : featured
                    ? "border-navy/20 shadow-[0_20px_50px_rgba(12,20,34,0.08)] ring-1 ring-navy/5"
                    : "border-line/80 shadow-[0_8px_24px_rgba(12,20,34,0.03)] hover:border-navy/15 hover:shadow-[0_14px_36px_rgba(12,20,34,0.06)]"
              }`}
            >
              {badge ? (
                <span
                  className={`absolute -top-2.5 left-6 rounded-[4px] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                    isCurrent
                      ? "bg-honey text-navy"
                      : "bg-navy text-white"
                  }`}
                  style={isCurrent ? undefined : { color: "#ffffff" }}
                >
                  {badge}
                </span>
              ) : null}

              <div className="shrink-0">
                <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">
                  {plan.name}
                </h2>
                <div className="mt-5 flex min-h-[2.75rem] flex-wrap items-baseline gap-1.5">
                  {showCompare ? (
                    <span className="mr-1 text-[15px] text-muted line-through">
                      {formatPrice(compareValue, plan.currency, false)}
                    </span>
                  ) : null}
                  <span className="font-display text-[2.35rem] leading-none tracking-[-0.03em] text-navy">
                    {price}
                  </span>
                  <span className="text-[13px] text-muted">{cadence}</span>
                </div>
                {plan.discountActive && plan.discountLabel ? (
                  <p className="mt-2 text-[12px] font-medium text-[#2F6B4F]">
                    {plan.discountLabel}
                  </p>
                ) : null}
                <p className="mt-4 min-h-[3.75rem] text-[13px] leading-relaxed text-ink-soft">
                  {plan.description}
                </p>
              </div>

              <div className="my-6 h-px shrink-0 bg-line" />

              <ul className="space-y-3">
                {plan.features.map((feature) => {
                  const struck = feature.startsWith("~~");
                  const label = struck
                    ? feature.replace(/^~~/, "").trim()
                    : feature;
                  return (
                    <li
                      key={feature}
                      className={`flex gap-2.5 text-[13px] leading-snug ${
                        struck ? "text-muted line-through" : "text-ink-soft"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          struck
                            ? "bg-[#f2f0ec] text-muted"
                            : "bg-[#eef2f0] text-success"
                        }`}
                      >
                        {struck ? (
                          <X size={10} strokeWidth={2.5} />
                        ) : (
                          <Check size={10} strokeWidth={2.5} />
                        )}
                      </span>
                      {label}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-auto pt-8">
                {cta.kind === "current" ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 w-full items-center justify-center rounded-md border border-honey/40 bg-[#fffaf0] text-[13px] font-semibold text-navy"
                  >
                    Current plan
                  </button>
                ) : cta.kind === "link" ? (
                  <Link
                    href={cta.href!}
                    className={`inline-flex h-11 w-full items-center justify-center rounded-md text-[13px] font-semibold transition ${
                      featured
                        ? "bg-navy text-white hover:bg-navy-deep"
                        : "border border-line bg-white text-navy hover:border-navy/25 hover:bg-[#f7f8fa]"
                    }`}
                    style={featured ? { color: "#ffffff" } : undefined}
                  >
                    {cta.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={
                      busySlug === plan.slug ||
                      (!plan.isFree && !paymentsReady)
                    }
                    onClick={() => {
                      if (
                        cta.confirmDowngrade &&
                        !window.confirm(
                          `Downgrade to ${plan.name}? You will be charged for the new plan period.`,
                        )
                      ) {
                        return;
                      }
                      void startCheckout(plan);
                    }}
                    className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-[13px] font-semibold transition disabled:opacity-70 ${
                      featured || cta.label === "Upgrade"
                        ? "bg-navy text-white hover:bg-navy-deep"
                        : "border border-line bg-white text-navy hover:border-navy/25 hover:bg-[#f7f8fa]"
                    }`}
                    style={
                      featured || cta.label === "Upgrade"
                        ? { color: "#ffffff" }
                        : undefined
                    }
                  >
                    {busySlug === plan.slug ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : null}
                    {!plan.isFree && !paymentsReady
                      ? "Temporarily unavailable"
                      : cta.label}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
