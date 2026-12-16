"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import {
  defaultPaymentConfig,
  getPaymentConfig,
  savePaymentConfig,
  type PaymentConfig,
  type PaymentModeName,
  type PaymentProviderName,
} from "@/lib/payments/settings";

function keepOrReplace(incoming: string, existing: string) {
  const v = incoming.trim();
  if (!v) return existing;
  if (v.includes("…")) return existing;
  return v;
}

export async function savePaymentSettings(formData: FormData) {
  await requireAdmin();
  const current = await getPaymentConfig();
  const next: PaymentConfig = defaultPaymentConfig();

  const enabledRaw = String(formData.get("enabled") || "").toLowerCase();
  next.enabled = enabledRaw === "on" || enabledRaw === "true" || enabledRaw === "1";
  const providerRaw = String(formData.get("activeProvider") || "STRIPE").toUpperCase();
  next.activeProvider = (
    providerRaw === "PAYSTACK" ? "PAYSTACK" : "STRIPE"
  ) as PaymentProviderName;
  const modeRaw = String(formData.get("mode") || "TEST").toUpperCase();
  next.mode = (modeRaw === "LIVE" ? "LIVE" : "TEST") as PaymentModeName;

  next.stripe.test.publishableKey = keepOrReplace(
    String(formData.get("stripe_test_publishable") || ""),
    current.stripe.test.publishableKey,
  );
  next.stripe.test.secretKey = keepOrReplace(
    String(formData.get("stripe_test_secret") || ""),
    current.stripe.test.secretKey,
  );
  next.stripe.test.webhookSecret = keepOrReplace(
    String(formData.get("stripe_test_webhook") || ""),
    current.stripe.test.webhookSecret,
  );

  next.stripe.live.publishableKey = keepOrReplace(
    String(formData.get("stripe_live_publishable") || ""),
    current.stripe.live.publishableKey,
  );
  next.stripe.live.secretKey = keepOrReplace(
    String(formData.get("stripe_live_secret") || ""),
    current.stripe.live.secretKey,
  );
  next.stripe.live.webhookSecret = keepOrReplace(
    String(formData.get("stripe_live_webhook") || ""),
    current.stripe.live.webhookSecret,
  );

  next.paystack.test.publicKey = keepOrReplace(
    String(formData.get("paystack_test_public") || ""),
    current.paystack.test.publicKey,
  );
  next.paystack.test.secretKey = keepOrReplace(
    String(formData.get("paystack_test_secret") || ""),
    current.paystack.test.secretKey,
  );
  next.paystack.live.publicKey = keepOrReplace(
    String(formData.get("paystack_live_public") || ""),
    current.paystack.live.publicKey,
  );
  next.paystack.live.secretKey = keepOrReplace(
    String(formData.get("paystack_live_secret") || ""),
    current.paystack.live.secretKey,
  );

  await savePaymentConfig(next);
  revalidatePath("/admin/settings/payments");
  revalidatePath("/admin/payments");
}
