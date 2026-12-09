"use client";

import { useState } from "react";
import { savePaymentSettings } from "@/app/admin/settings/payments/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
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

  return (
    <form
      action={async (fd) => {
        setPending(true);
        try {
          await savePaymentSettings(fd);
          toast.success("Payment settings saved");
        } catch {
          toast.error("Couldn’t save payment settings");
        } finally {
          setPending(false);
        }
      }}
      className="space-y-6"
    >
      <div className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-3">
        <label className="flex items-center gap-2 text-sm font-medium text-navy">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={config.enabled}
            className="h-4 w-4 rounded border-line"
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
          <select name="mode" defaultValue={config.mode} className="admin-input w-full">
            <option value="TEST">Test</option>
            <option value="LIVE">Live</option>
          </select>
        </Field>
      </div>

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold text-navy">Stripe — Test</h2>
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

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold text-navy">Stripe — Live</h2>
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

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold text-navy">Paystack — Test</h2>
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

      <section className="rounded-xl border border-line bg-white p-5">
        <h2 className="text-sm font-semibold text-navy">Paystack — Live</h2>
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

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          loading={pending}
          loadingText="Saving…"
          className="h-10 rounded-md"
        >
          Save payment settings
        </Button>
        <span className="text-[12px] text-muted">
          Webhooks: /api/billing/stripe/webhook · /api/billing/paystack/webhook
        </span>
      </div>
    </form>
  );
}
