"use client";

import { useState } from "react";
import { ArrowUpRight, Check, CreditCard, Loader2, Award, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export type ModalPlan = {
  id: string;
  slug: string;
  name: string;
  description: string;
  monthlyPrice: number;
  biAnnualPrice: number;
  currency: string;
  isFree: boolean;
  features: string[];
  badgeLabel?: string | null;
};

function fmt(amount: number, currency: string, isFree: boolean) {
  if (isFree) return "Free";
  const sym = currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";
  return `${sym}${amount.toFixed(2)}`;
}

export function PlanUpgradeButton({
  plans,
  currentPlanSlug,
  label = "Upgrade plan",
  variant = "primary",
  className,
}: {
  plans: ModalPlan[];
  currentPlanSlug?: string | null;
  label?: string;
  variant?: "primary" | "secondary" | "honey";
  className?: string;
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [interval, setInterval] = useState<"monthly" | "biAnnual">("monthly");
  const [selectedSlug, setSelectedSlug] = useState<string>(
    plans.find((p) => p.slug !== currentPlanSlug && !p.isFree)?.slug ||
      plans[0]?.slug ||
      "",
  );
  const [couponCode, setCouponCode] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = plans.find((p) => p.slug === selectedSlug) || plans[0];

  async function handleCheckout() {
    if (!selected) return;
    if (selected.slug === currentPlanSlug) {
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: selected.slug,
          interval: interval === "biAnnual" ? "BI_ANNUAL" : "MONTHLY",
          couponCode: couponCode.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        redirectUrl?: string;
        url?: string;
        free?: boolean;
        error?: string;
      };
      if (!res.ok) {
        toast.error(data.error || "Could not start checkout.");
        setBusy(false);
        return;
      }
      const redirect = data.redirectUrl || data.url;
      if (redirect) {
        window.location.href = redirect;
        return;
      }
      toast.success("Plan updated");
      setOpen(false);
      window.location.reload();
    } catch {
      toast.error("Network error starting checkout.");
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          variant === "primary"
            ? "btn-primary text-[12.5px]"
            : variant === "honey"
              ? "btn-honey !h-10 !px-5 whitespace-nowrap text-[13px]"
              : "btn-secondary text-[12.5px]",
          className,
        )}
        style={variant === "primary" ? { color: "#ffffff" } : undefined}
      >
        <Award size={13.5} />
        {label}
      </button>

      <Modal
        open={open}
        onClose={() => !busy && setOpen(false)}
        coverImage="/brand/modal-plan.svg"
        coverBadge="Membership & Billing"
        title="Change or upgrade your plan"
        subline="Switch tiers instantly or apply a promo code at checkout."
        icon={CreditCard}
        size="lg"
        footer={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => setOpen(false)}
              className="btn-secondary !py-2 text-[12.5px]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy || !selected || selected.slug === currentPlanSlug}
              onClick={handleCheckout}
              className="btn-primary !py-2 text-[12.5px]"
              style={{ color: "#ffffff" }}
            >
              {busy ? (
                <>
                  <Loader2 size={13.5} className="animate-spin" />
                  Redirecting…
                </>
              ) : selected?.slug === currentPlanSlug ? (
                "Current plan"
              ) : (
                <>
                  Continue with {selected?.name}
                  <ArrowUpRight size={13.5} />
                </>
              )}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Interval toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full border border-[#e8e5df] bg-[#f2f0ec] p-0.5">
              {(["monthly", "biAnnual"] as const).map((mode) => {
                const active = interval === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setInterval(mode)}
                    className={cn(
                      "rounded-full px-3.5 py-1 text-[12px] font-semibold transition",
                      active
                        ? "bg-[#141c2c] text-white"
                        : "text-ink-soft hover:text-navy",
                    )}
                    style={active ? { color: "#ffffff" } : undefined}
                  >
                    {mode === "monthly" ? "Monthly" : "6-month (Save)"}
                  </button>
                );
              })}
            </div>

            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Promo code (optional)"
              className="h-8 w-48 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-3 text-[12px] uppercase text-navy outline-none focus:border-navy/40 focus:bg-white"
            />
          </div>

          {/* Selectable plan cards */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {plans.map((plan) => {
              const active = plan.slug === selectedSlug;
              const isCurrent = plan.slug === currentPlanSlug;
              const price =
                interval === "biAnnual" ? plan.biAnnualPrice : plan.monthlyPrice;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedSlug(plan.slug)}
                  className={cn(
                    "flex flex-col rounded-2xl border p-4 text-left transition",
                    active
                      ? "border-[#141c2c] bg-[#faf9f7] ring-1 ring-[#141c2c]"
                      : "border-[#e8e5df] bg-white hover:border-navy/25",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-navy">
                        {plan.name}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-muted">
                        {plan.description}
                      </p>
                    </div>
                    {isCurrent ? (
                      <span className="shrink-0 rounded-full bg-[#e6f4ed] px-2 py-0.5 text-[10px] font-semibold text-[#17593c]">
                        Current
                      </span>
                    ) : plan.badgeLabel ? (
                      <span className="shrink-0 rounded-full bg-[#fbf5e4] px-2 py-0.5 text-[10px] font-semibold text-honey-deep">
                        {plan.badgeLabel}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-3 font-display text-2xl leading-none text-navy tabular-nums">
                    {fmt(price, plan.currency, plan.isFree)}
                    {!plan.isFree ? (
                      <span className="ml-1 font-sans text-[11.5px] font-normal text-muted">
                        /mo
                      </span>
                    ) : null}
                  </p>

                  <ul className="mt-3 space-y-1 border-t border-[#ece9e3] pt-2.5">
                    {plan.features.slice(0, 3).map((f) => {
                      const struck = f.startsWith("~~");
                      const text = struck ? f.replace(/^~~/, "").trim() : f;
                      return (
                        <li
                          key={f}
                          className={cn(
                            "flex items-center gap-1.5 text-[11.5px]",
                            struck
                              ? "text-muted line-through"
                              : "text-ink-soft",
                          )}
                        >
                          {struck ? (
                            <X size={11} className="shrink-0 text-muted" />
                          ) : (
                            <Check size={11} className="shrink-0 text-success" />
                          )}
                          <span className="truncate">{text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </>
  );
}
