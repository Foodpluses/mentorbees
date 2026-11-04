"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";

const plans = [
  {
    slug: "freemium",
    name: "Freemium",
    description:
      "Complimentary sessions exposing you to the perks of joining Mentorbees.",
    monthly: 0,
    biAnnual: 0,
    free: true,
    features: [
      "1 Interview Q&A session",
      "1 Live work project presentation",
      "1 Pre-interview task review",
      "Lifetime company interview Q&A",
      "1 job-spec review",
      "1 application assist",
      "1 on-the-job support",
      "Up to 90 applications/week",
    ],
  },
  {
    slug: "medium",
    name: "Medium",
    description:
      "For those looking to apply for jobs immediately after training.",
    monthly: 15.99,
    biAnnual: 79.99,
    features: [
      "2 Interview Q&A sessions",
      "2 Live project presentations",
      "2 Pre-interview task reviews",
      "Lifetime company interview Q&A",
      "1 job-spec review",
      "1 application assist",
      "1 on-the-job support",
      "Up to 90 applications/week",
    ],
  },
  {
    slug: "premium",
    name: "Premium",
    description:
      "For those not confident enough to apply or attend interviews yet.",
    monthly: 22.99,
    biAnnual: 119.99,
    featured: true,
    features: [
      "3 Interview Q&A sessions",
      "3 Live project presentations",
      "3 Pre-interview task reviews",
      "Lifetime company interview Q&A",
      "1 job-spec review",
      "1 application assist",
      "1 on-the-job support",
      "Up to 90 applications/week",
    ],
  },
  {
    slug: "optimum",
    name: "Optimum",
    description:
      "For those in jobs looking to bounce back after a few no's.",
    monthly: 33.99,
    biAnnual: 179.99,
    features: [
      "4/5 Interview Q&A sessions",
      "4/5 Live project presentations",
      "4/5 Pre-interview task reviews",
      "Lifetime company interview Q&A",
      "1 job-spec review",
      "1 application assist",
      "1 on-the-job support",
      "Up to 90 applications/week",
    ],
  },
];

export default function PricingPage() {
  const [interval, setInterval] = useState<"monthly" | "biAnnual">("monthly");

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
          </p>
          <div className="mt-9 inline-flex rounded-md border border-line bg-[#f7f8fa] p-1">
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
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 pt-12 md:grid-cols-2 md:gap-6 md:px-8 xl:grid-cols-4">
        {plans.map((plan) => {
          const price = plan.free
            ? "Free"
            : interval === "monthly"
              ? `£${plan.monthly.toFixed(2)}`
              : `£${plan.biAnnual.toFixed(2)}`;
          const cadence = plan.free
            ? "7-day trial"
            : interval === "monthly"
              ? "/ month"
              : "/ 6 months";
          const featured = Boolean(plan.featured);

          return (
            <article
              key={plan.slug}
              className={`relative flex h-full flex-col rounded-xl border bg-white px-6 pb-6 pt-7 transition duration-200 ${
                featured
                  ? "border-navy/20 shadow-[0_20px_50px_rgba(12,20,34,0.08)] ring-1 ring-navy/5"
                  : "border-line/80 shadow-[0_8px_24px_rgba(12,20,34,0.03)] hover:border-navy/15 hover:shadow-[0_14px_36px_rgba(12,20,34,0.06)]"
              }`}
            >
              {featured && (
                <span className="absolute -top-2.5 left-6 rounded-[4px] bg-navy px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                  Popular
                </span>
              )}

              <div className="shrink-0">
                <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">
                  {plan.name}
                </h2>
                <div className="mt-5 flex min-h-[2.75rem] items-baseline gap-1.5">
                  <span className="font-display text-[2.35rem] leading-none tracking-[-0.03em] text-navy">
                    {price}
                  </span>
                  <span className="text-[13px] text-muted">{cadence}</span>
                </div>
                <p className="mt-4 min-h-[3.75rem] text-[13px] leading-relaxed text-ink-soft">
                  {plan.description}
                </p>
              </div>

              <div className="my-6 h-px shrink-0 bg-line" />

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-2.5 text-[13px] leading-snug text-ink-soft"
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#eef2f0] text-success">
                      <Check size={10} strokeWidth={2.5} />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Link
                  href={`/register?role=mentee&plan=${plan.slug}`}
                  className={`inline-flex h-11 w-full items-center justify-center rounded-md text-[13px] font-semibold transition ${
                    featured
                      ? "bg-navy text-white hover:bg-navy-deep"
                      : "border border-line bg-white text-navy hover:border-navy/25 hover:bg-[#f7f8fa]"
                  }`}
                  style={featured ? { color: "#ffffff" } : undefined}
                >
                  Select plan
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      <p className="mx-auto mt-10 max-w-lg px-5 text-center text-[13px] text-muted md:px-8">
        Cancel anytime during your trial. Plans renew automatically unless you
        turn auto-renew off.
      </p>
    </div>
  );
}
