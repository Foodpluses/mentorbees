import Stripe from "stripe";
import {
  getActivePaystackKeys,
  getActiveStripeKeys,
  getPaymentConfig,
  type PaymentConfig,
  type PaymentModeName,
  type PaymentProviderName,
} from "@/lib/payments/settings";

/** Rough display FX: plan prices are GBP in seed; charge USD at gateway. */
const GBP_TO_USD = 1.27;

export function planAmountToUsdCents(
  amount: number,
  currency: string,
  isFree: boolean,
): number {
  if (isFree || amount <= 0) return 0;
  const cur = currency.toUpperCase();
  if (cur === "USD") return Math.round(amount * 100);
  if (cur === "GBP") return Math.round(amount * GBP_TO_USD * 100);
  if (cur === "EUR") return Math.round(amount * 1.08 * 100);
  return Math.round(amount * 100);
}

export function periodEndFromInterval(interval: "MONTHLY" | "BI_ANNUAL", from = new Date()) {
  const end = new Date(from);
  if (interval === "BI_ANNUAL") end.setMonth(end.getMonth() + 6);
  else end.setMonth(end.getMonth() + 1);
  return end;
}

/** Thrown for payment setup issues. `userMessage` is safe for mentees; `message` is internal. */
export class PaymentSetupError extends Error {
  userMessage: string;
  code: "DISABLED" | "MISSING_KEYS" | "PROVIDER";

  constructor(
    code: PaymentSetupError["code"],
    internal: string,
    userMessage = "Checkout is temporarily unavailable. Please try again later or contact support.",
  ) {
    super(internal);
    this.name = "PaymentSetupError";
    this.code = code;
    this.userMessage = userMessage;
  }
}

export function toUserFacingPaymentError(err: unknown): string {
  if (err instanceof PaymentSetupError) return err.userMessage;
  return "We couldn’t start checkout right now. Please try again in a moment.";
}

export async function getPaymentsAvailability(): Promise<{
  ready: boolean;
  provider: PaymentProviderName | null;
  mode: PaymentModeName | null;
}> {
  const config = await getPaymentConfig();
  if (!config.enabled) {
    return { ready: false, provider: null, mode: null };
  }
  if (config.activeProvider === "STRIPE") {
    const keys = getActiveStripeKeys(config);
    if (!keys.secretKey) return { ready: false, provider: null, mode: null };
  } else {
    const keys = getActivePaystackKeys(config);
    if (!keys.secretKey) return { ready: false, provider: null, mode: null };
  }
  return {
    ready: true,
    provider: config.activeProvider,
    mode: config.mode,
  };
}

export async function requirePaymentsReady(): Promise<{
  config: PaymentConfig;
  provider: PaymentProviderName;
  mode: PaymentModeName;
}> {
  const config = await getPaymentConfig();
  if (!config.enabled) {
    throw new PaymentSetupError(
      "DISABLED",
      "Payments are disabled in admin settings.",
    );
  }
  if (config.activeProvider === "STRIPE") {
    const keys = getActiveStripeKeys(config);
    if (!keys.secretKey) {
      throw new PaymentSetupError(
        "MISSING_KEYS",
        "Stripe secret key is not configured for the active mode.",
      );
    }
  } else {
    const keys = getActivePaystackKeys(config);
    if (!keys.secretKey) {
      throw new PaymentSetupError(
        "MISSING_KEYS",
        "Paystack secret key is not configured for the active mode.",
      );
    }
  }
  return {
    config,
    provider: config.activeProvider,
    mode: config.mode,
  };
}

export function createStripeClient(config: PaymentConfig) {
  const keys = getActiveStripeKeys(config);
  return new Stripe(keys.secretKey, {
    apiVersion: "2026-11-18.endive",
  });
}

export async function createStripeCheckout(params: {
  config: PaymentConfig;
  email: string;
  userId: string;
  planId: string;
  planName: string;
  planSlug: string;
  interval: "MONTHLY" | "BI_ANNUAL";
  amountCents: number;
  successUrl: string;
  cancelUrl: string;
  couponId?: string | null;
  couponCode?: string | null;
}) {
  const stripe = createStripeClient(params.config);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: params.amountCents,
          product_data: {
            name: `Mentorbees ${params.planName}`,
            description:
              params.interval === "MONTHLY" ? "Monthly membership" : "Bi-annual membership",
          },
        },
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      userId: params.userId,
      planId: params.planId,
      planSlug: params.planSlug,
      interval: params.interval,
      provider: "STRIPE",
      ...(params.couponId ? { couponId: params.couponId } : {}),
      ...(params.couponCode ? { couponCode: params.couponCode } : {}),
    },
  });
  return session;
}

export async function initializePaystack(params: {
  config: PaymentConfig;
  email: string;
  userId: string;
  planId: string;
  planSlug: string;
  interval: "MONTHLY" | "BI_ANNUAL";
  amountCents: number;
  callbackUrl: string;
  couponId?: string | null;
  couponCode?: string | null;
}) {
  const keys = getActivePaystackKeys(params.config);
  const reference = `mb_${params.userId.slice(0, 8)}_${Date.now()}`;
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${keys.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountCents,
      currency: "USD",
      reference,
      callback_url: params.callbackUrl,
      metadata: {
        userId: params.userId,
        planId: params.planId,
        planSlug: params.planSlug,
        interval: params.interval,
        provider: "PAYSTACK",
        ...(params.couponId ? { couponId: params.couponId } : {}),
        ...(params.couponCode ? { couponCode: params.couponCode } : {}),
      },
    }),
  });
  const data = (await res.json()) as {
    status: boolean;
    message?: string;
    data?: { authorization_url: string; access_code: string; reference: string };
  };
  if (!data.status || !data.data) {
    throw new Error(data.message || "Paystack initialize failed");
  }
  return data.data;
}

export async function verifyPaystack(reference: string, config: PaymentConfig) {
  const keys = getActivePaystackKeys(config);
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${keys.secretKey}` },
    },
  );
  const data = (await res.json()) as {
    status: boolean;
    data?: {
      status: string;
      amount: number;
      currency: string;
      reference: string;
      metadata?: Record<string, string>;
      customer?: { customer_code?: string };
    };
  };
  if (!data.status || !data.data) return null;
  return data.data;
}
