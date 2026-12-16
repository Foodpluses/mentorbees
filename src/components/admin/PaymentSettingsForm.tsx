"use client";

import { CheckCircle2, CreditCard, Shield } from "lucide-react";
import { useMemo, useState } from "react";
import { savePaymentSettings } from "@/app/admin/settings/payments/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { StatusPill, Tray } from "@/components/ui/Surface";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type PublicConfig = {
  enabled: boolean;
  activeProvider: "STRIPE" | "PAYSTACK";
  mode: "TEST" | "LIVE";
  stripe: {
    test: {
      publishableKey: string;
      secretKeySet: boolean;
      secretKeyMasked: string;
      webhookSecretSet: boolean;
      webhookSecretMasked: string;
    };
    live: {
      publishableKey: string;
      secretKeySet: boolean;
      secretKeyMasked: string;
      webhookSecretSet: boolean;
      webhookSecretMasked: string;
    };
  };
  paystack: {
    test: { publicKey: string; secretKeySet: boolean; secretKeyMasked: string };
    live: { publicKey: string; secretKeySet: boolean; secretKeyMasked: string };
  };
};

function SecretInput({
  name,
  label,
  set,
  masked,
  placeholder,
}: {
  name: string;
  label: string;
  set: boolean;
  masked: string;
  placeholder: string;
}) {
  return (
    <Field label={`${label}${set ? ` (saved: ${masked})` : ""}`}>
      <input
        name={name}
        type="password"
        autoComplete="off"
        placeholder={set ? "Leave blank to keep current" : placeholder}
        className="admin-input w-full"
      />
    </Field>
  );
}

export function PaymentSettingsForm({ config }: { config: PublicConfig }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [enabled, setEnabled] = useState(config.enabled);
  const [activeProvider, setActiveProvider] = useState<"STRIPE" | "PAYSTACK">(
    config.activeProvider,
  );
  const [mode, setMode] = useState<"TEST" | "LIVE">(config.mode);

  const stripeReady = useMemo(() => {
    const keys = mode === "LIVE" ? config.stripe.live : config.stripe.test;
    return Boolean(keys.secretKeySet && keys.publishableKey);
  }, [config.stripe, mode]);

  const paystackReady = useMemo(() => {
    const keys = mode === "LIVE" ? config.paystack.live : config.paystack.test;
    return Boolean(keys.secretKeySet && keys.publicKey);
  }, [config.paystack, mode]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await savePaymentSettings(fd);
      toast.success("Payment settings saved");
    } catch {
      toast.error("Couldn’t save payment settings");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="enabled" value={enabled ? "on" : ""} />
      <input type="hidden" name="activeProvider" value={activeProvider} />
      <input type="hidden" name="mode" value={mode} />

      <Tray>
        <div className="mb-card space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[14.5px] font-semibold text-navy">
                Checkout gateways
              </h2>
              <p className="mt-0.5 text-[12.5px] text-muted">
                Choose Stripe and/or Paystack, then set which provider and mode
                mentees use at checkout.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill tone={enabled ? "success" : "warn"}>
                {enabled ? "Payments on" : "Payments off"}
              </StatusPill>
              <StatusPill tone={mode === "LIVE" ? "danger" : "neutral"}>
                {mode} mode
              </StatusPill>
              <StatusPill tone="navy">{activeProvider}</StatusPill>
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-3 text-[13px] font-medium text-navy">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-navy"
            />
            Enable paid checkout for mentee plan upgrades
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setActiveProvider("STRIPE")}
              className={cn(
                "rounded-2xl border p-4 text-left transition",
                activeProvider === "STRIPE"
                  ? "border-navy bg-[#141c2c] shadow-[0_8px_24px_rgba(20,28,44,0.14)]"
                  : "border-[#e8e5df] bg-white hover:border-navy/25",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-xl",
                    activeProvider === "STRIPE"
                      ? "bg-white/12 text-honey"
                      : "bg-[#f4f2ee] text-navy",
                  )}
                >
                  <CreditCard size={15} />
                </span>
                {stripeReady ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                      activeProvider === "STRIPE"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-emerald-50 text-emerald-800",
                    )}
                  >
                    <CheckCircle2 size={11} />
                    Keys ready
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                      activeProvider === "STRIPE"
                        ? "bg-white/10 text-white/70"
                        : "bg-[#f4f2ee] text-muted",
                    )}
                  >
                    Needs keys
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "mt-3 text-[14px] font-semibold",
                  activeProvider === "STRIPE" ? "text-white" : "text-navy",
                )}
              >
                Stripe
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[12px] leading-snug",
                  activeProvider === "STRIPE" ? "text-white/70" : "text-muted",
                )}
              >
                Cards worldwide via Stripe Checkout. Recommended for GBP/USD/EUR
                mentees.
              </p>
              {activeProvider === "STRIPE" ? (
                <p className="mt-2 text-[11px] font-semibold text-honey">
                  Active checkout provider
                </p>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setActiveProvider("PAYSTACK")}
              className={cn(
                "rounded-2xl border p-4 text-left transition",
                activeProvider === "PAYSTACK"
                  ? "border-navy bg-[#141c2c] shadow-[0_8px_24px_rgba(20,28,44,0.14)]"
                  : "border-[#e8e5df] bg-white hover:border-navy/25",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-xl",
                    activeProvider === "PAYSTACK"
                      ? "bg-white/12 text-honey"
                      : "bg-[#f4f2ee] text-navy",
                  )}
                >
                  <Shield size={15} />
                </span>
                {paystackReady ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                      activeProvider === "PAYSTACK"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-emerald-50 text-emerald-800",
                    )}
                  >
                    <CheckCircle2 size={11} />
                    Keys ready
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
                      activeProvider === "PAYSTACK"
                        ? "bg-white/10 text-white/70"
                        : "bg-[#f4f2ee] text-muted",
                    )}
                  >
                    Needs keys
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "mt-3 text-[14px] font-semibold",
                  activeProvider === "PAYSTACK" ? "text-white" : "text-navy",
                )}
              >
                Paystack
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[12px] leading-snug",
                  activeProvider === "PAYSTACK" ? "text-white/70" : "text-muted",
                )}
              >
                Strong for African card and bank channels. Use when charging
                primarily via Paystack.
              </p>
              {activeProvider === "PAYSTACK" ? (
                <p className="mt-2 text-[11px] font-semibold text-honey">
                  Active checkout provider
                </p>
              ) : null}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["TEST", "LIVE"] as const).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition",
                    active
                      ? "border-navy bg-navy text-white"
                      : "border-[#e4e1db] bg-white text-ink-soft hover:border-navy/30 hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {m === "TEST" ? "Test mode" : "Live mode"}
                </button>
              );
            })}
          </div>
        </div>
      </Tray>

      <Tray>
        <div className="grid gap-1.5">
          <section className="mb-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard size={15} className="text-honey-deep" />
                <h2 className="text-[14px] font-semibold text-navy">
                  Stripe credentials
                </h2>
              </div>
              <StatusPill tone={stripeReady ? "success" : "warn"}>
                {stripeReady ? "Ready for active mode" : "Add keys for active mode"}
              </StatusPill>
            </div>
            <p className="mt-1 text-[12px] text-muted">
              Dashboard → Developers → API keys. Webhook endpoint:{" "}
              <code className="rounded bg-[#f4f2ee] px-1.5 py-0.5 text-[11px]">
                /api/billing/stripe/webhook
              </code>{" "}
              (event: <code className="text-[11px]">checkout.session.completed</code>)
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Test
                </p>
                <div className="mt-2.5 grid gap-4 md:grid-cols-2">
                  <Field label="Publishable key">
                    <input
                      name="stripe_test_publishable"
                      defaultValue={config.stripe.test.publishableKey}
                      className="admin-input w-full"
                      placeholder="pk_test_…"
                    />
                  </Field>
                  <SecretInput
                    name="stripe_test_secret"
                    label="Secret key"
                    set={config.stripe.test.secretKeySet}
                    masked={config.stripe.test.secretKeyMasked}
                    placeholder="sk_test_…"
                  />
                  <SecretInput
                    name="stripe_test_webhook"
                    label="Webhook secret"
                    set={config.stripe.test.webhookSecretSet}
                    masked={config.stripe.test.webhookSecretMasked}
                    placeholder="whsec_…"
                  />
                </div>
              </div>

              <div className="border-t border-[#ece9e3] pt-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Live
                </p>
                <div className="mt-2.5 grid gap-4 md:grid-cols-2">
                  <Field label="Publishable key">
                    <input
                      name="stripe_live_publishable"
                      defaultValue={config.stripe.live.publishableKey}
                      className="admin-input w-full"
                      placeholder="pk_live_…"
                    />
                  </Field>
                  <SecretInput
                    name="stripe_live_secret"
                    label="Secret key"
                    set={config.stripe.live.secretKeySet}
                    masked={config.stripe.live.secretKeyMasked}
                    placeholder="sk_live_…"
                  />
                  <SecretInput
                    name="stripe_live_webhook"
                    label="Webhook secret"
                    set={config.stripe.live.webhookSecretSet}
                    masked={config.stripe.live.webhookSecretMasked}
                    placeholder="whsec_…"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="mb-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield size={15} className="text-honey-deep" />
                <h2 className="text-[14px] font-semibold text-navy">
                  Paystack credentials
                </h2>
              </div>
              <StatusPill tone={paystackReady ? "success" : "warn"}>
                {paystackReady
                  ? "Ready for active mode"
                  : "Add keys for active mode"}
              </StatusPill>
            </div>
            <p className="mt-1 text-[12px] text-muted">
              Settings → API Keys &amp; Webhooks. Callback uses{" "}
              <code className="rounded bg-[#f4f2ee] px-1.5 py-0.5 text-[11px]">
                /api/billing/paystack/callback
              </code>
            </p>

            <div className="mt-5 space-y-5">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Test
                </p>
                <div className="mt-2.5 grid gap-4 md:grid-cols-2">
                  <Field label="Public key">
                    <input
                      name="paystack_test_public"
                      defaultValue={config.paystack.test.publicKey}
                      className="admin-input w-full"
                      placeholder="pk_test_…"
                    />
                  </Field>
                  <SecretInput
                    name="paystack_test_secret"
                    label="Secret key"
                    set={config.paystack.test.secretKeySet}
                    masked={config.paystack.test.secretKeyMasked}
                    placeholder="sk_test_…"
                  />
                </div>
              </div>

              <div className="border-t border-[#ece9e3] pt-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Live
                </p>
                <div className="mt-2.5 grid gap-4 md:grid-cols-2">
                  <Field label="Public key">
                    <input
                      name="paystack_live_public"
                      defaultValue={config.paystack.live.publicKey}
                      className="admin-input w-full"
                      placeholder="pk_live_…"
                    />
                  </Field>
                  <SecretInput
                    name="paystack_live_secret"
                    label="Secret key"
                    set={config.paystack.live.secretKeySet}
                    masked={config.paystack.live.secretKeyMasked}
                    placeholder="sk_live_…"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </Tray>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[12px] text-muted">
          Active provider must have keys for the selected mode before mentee
          upgrades can charge. Free plan switches never hit a gateway.
        </p>
        <Button type="submit" loading={pending} loadingText="Saving…">
          Save payment settings
        </Button>
      </div>
    </form>
  );
}
