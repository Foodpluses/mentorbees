import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PaymentSettingsForm } from "@/components/admin/PaymentSettingsForm";
import { PageHeader, StatusPill } from "@/components/ui/Surface";
import { requireAdmin } from "@/lib/admin";
import {
  getActivePaystackKeys,
  getActiveStripeKeys,
  getPaymentConfig,
  toPublicPaymentConfig,
} from "@/lib/payments/settings";

export const dynamic = "force-dynamic";

export default async function AdminPaymentSettingsPage() {
  await requireAdmin();
  const raw = await getPaymentConfig();
  const config = toPublicPaymentConfig(raw);
  const stripeKeys = getActiveStripeKeys(raw);
  const paystackKeys = getActivePaystackKeys(raw);
  const stripeReady = Boolean(stripeKeys.secretKey && stripeKeys.publishableKey);
  const paystackReady = Boolean(paystackKeys.secretKey && paystackKeys.publicKey);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Billing"
        title="Payment gateways"
        subline="Configure Stripe and Paystack test/live keys, then pick which provider mentees use at checkout."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/settings" className="btn-secondary text-[12.5px]">
              <ArrowLeft size={13.5} />
              All settings
            </Link>
            <Link href="/admin/payments" className="btn-secondary text-[12.5px]">
              Payment ledger
            </Link>
            <StatusPill tone={config.enabled ? "success" : "warn"}>
              {config.enabled ? "Checkout on" : "Checkout off"}
            </StatusPill>
            <StatusPill tone={config.activeProvider === "STRIPE" ? "navy" : "neutral"}>
              Active: {config.activeProvider}
            </StatusPill>
            <StatusPill tone={stripeReady ? "success" : "warn"}>
              Stripe {stripeReady ? "ready" : "needs keys"}
            </StatusPill>
            <StatusPill tone={paystackReady ? "success" : "warn"}>
              Paystack {paystackReady ? "ready" : "needs keys"}
            </StatusPill>
          </div>
        }
      />
      <PaymentSettingsForm config={config} />
    </div>
  );
}
