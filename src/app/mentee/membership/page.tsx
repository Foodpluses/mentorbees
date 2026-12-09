import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";

export const dynamic = "force-dynamic";

export default async function MenteeMembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ upgraded?: string; failed?: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const params = await searchParams;

  const subscription = await prisma.subscription.findFirst({
    where: { userId: session.user.id },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["upgraded"]} />
      </Suspense>
      <div>
        <h1 className="font-display text-3xl text-navy">Membership</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Your plan, trial window, and what renews next.
        </p>
      </div>

      {params.failed ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Payment could not be verified. Try again or contact support.
        </p>
      ) : null}

      <div className="rounded-xl border border-line bg-white p-6">
        {subscription ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Current plan
            </p>
            <h2 className="mt-2 font-display text-3xl text-navy">
              {subscription.plan.name}
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Status: {subscription.status.replace(/_/g, " ")} · Interval:{" "}
              {subscription.interval.replace(/_/g, " ").toLowerCase()}
              {subscription.provider ? ` · Via ${subscription.provider}` : ""}
            </p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md bg-[#fafbfc] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Price
                </dt>
                <dd className="mt-1 text-lg font-semibold text-navy">
                  {subscription.plan.isFree
                    ? "Free"
                    : `${formatMoney(Number(subscription.plan.monthlyPrice))}/mo`}
                </dd>
              </div>
              <div className="rounded-md bg-[#fafbfc] p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {subscription.trialEndsAt ? "Trial ends" : "Period ends"}
                </dt>
                <dd className="mt-1 text-lg font-semibold text-navy">
                  {(
                    subscription.trialEndsAt || subscription.currentPeriodEnd
                  ).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
            </dl>
            <ul className="mt-6 space-y-2">
              {subscription.plan.features.map((feature) => (
                <li key={feature} className="text-sm text-ink-soft">
                  · {feature}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div>
            <h2 className="text-xl font-semibold text-navy">No active plan</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Start a free trial to unlock interview sessions and job support.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/mentee/pricing"
            className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            {subscription ? "Upgrade / change plan" : "View pricing"}
          </Link>
          <Link
            href="/mentee/services"
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
          >
            See included services
          </Link>
        </div>
      </div>
    </div>
  );
}
