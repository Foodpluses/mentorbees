"use client";

import { CreditCard } from "lucide-react";
import { useState } from "react";
import { savePaymentSettings } from "@/app/admin/settings/payments/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { Tray } from "@/components/ui/Surface";
import { useToast } from "@/components/ui/toast";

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
      <Tray>
        <div className="mb-card grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
          <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5 text-[13px] font-medium text-navy">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={config.enabled}
              className="h-4 w-4 rounded border-line accent-navy"
            />
            Enable payments
          </label>
          <Field label="Active provider">
            <select
              name="activeProvider"
              defaultValue={config.activeProvider}
              className="admin-input w-full"
            >
              <option value="STRIPE">Stripe</option>
              <option value="PAYSTACK">Paystack</option>
            </select>
          </Field>
          <Field label="Mode">
            <select
              name="mode"
              defaultValue={config.mode}
              className="admin-input w-full"
            >
              <option value="TEST">Test</option>
              <option value="LIVE">Live</option>
            </select>
          </Field>
        </div>
      </Tray>

      <Tray>
        <div className="grid gap-1.5">
          <section className="mb-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <CreditCard size={15} className="text-honey-deep" />
              <h2 className="text-[14px] font-semibold text-navy">
                Stripe — Test
              </h2>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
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
          </section>

          <section className="mb-card p-5 sm:p-6">
            <h2 className="text-[14px] font-semibold text-navy">
              Stripe — Live
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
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
          </section>

          <section className="mb-card p-5 sm:p-6">
            <h2 className="text-[14px] font-semibold text-navy">
              Paystack — Test
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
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
          </section>

          <section className="mb-card p-5 sm:p-6">
            <h2 className="text-[14px] font-semibold text-navy">
              Paystack — Live
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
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
          </section>
        </div>
      </Tray>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[12px] text-muted">
          Webhooks: /api/billing/stripe/webhook · /api/billing/paystack/webhook
        </span>
        <Button type="submit" loading={pending} loadingText="Saving…">
          Save payment settings
        </Button>
      </div>
    </form>
  );
}
