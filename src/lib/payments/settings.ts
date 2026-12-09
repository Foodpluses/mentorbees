import { prisma } from "@/lib/prisma";

export type PaymentProviderName = "STRIPE" | "PAYSTACK";
export type PaymentModeName = "TEST" | "LIVE";

export type PaymentConfig = {
  enabled: boolean;
  activeProvider: PaymentProviderName;
  mode: PaymentModeName;
  stripe: {
    test: { publishableKey: string; secretKey: string; webhookSecret: string };
    live: { publishableKey: string; secretKey: string; webhookSecret: string };
  };
  paystack: {
    test: { publicKey: string; secretKey: string };
    live: { publicKey: string; secretKey: string };
  };
};

export const PAYMENTS_SETTING_KEY = "payments.config";

export const defaultPaymentConfig = (): PaymentConfig => ({
  enabled: false,
  activeProvider: "STRIPE",
  mode: "TEST",
  stripe: {
    test: { publishableKey: "", secretKey: "", webhookSecret: "" },
    live: { publishableKey: "", secretKey: "", webhookSecret: "" },
  },
  paystack: {
    test: { publicKey: "", secretKey: "" },
    live: { publicKey: "", secretKey: "" },
  },
});

export async function getPaymentConfig(): Promise<PaymentConfig> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: PAYMENTS_SETTING_KEY },
  });
  if (!row?.value) return defaultPaymentConfig();
  try {
    const parsed = JSON.parse(row.value) as Partial<PaymentConfig>;
    const base = defaultPaymentConfig();
    return {
      ...base,
      ...parsed,
      stripe: {
        test: { ...base.stripe.test, ...parsed.stripe?.test },
        live: { ...base.stripe.live, ...parsed.stripe?.live },
      },
      paystack: {
        test: { ...base.paystack.test, ...parsed.paystack?.test },
        live: { ...base.paystack.live, ...parsed.paystack?.live },
      },
    };
  } catch {
    return defaultPaymentConfig();
  }
}

export async function savePaymentConfig(config: PaymentConfig) {
  await prisma.siteSetting.upsert({
    where: { key: PAYMENTS_SETTING_KEY },
    update: { value: JSON.stringify(config) },
    create: { key: PAYMENTS_SETTING_KEY, value: JSON.stringify(config) },
  });
}

/** Client-safe view: secrets masked, only public keys exposed when set. */
export function toPublicPaymentConfig(config: PaymentConfig) {
  const mask = (v: string) => (v ? `${v.slice(0, 7)}…${v.slice(-4)}` : "");
  return {
    enabled: config.enabled,
    activeProvider: config.activeProvider,
    mode: config.mode,
    stripe: {
      test: {
        publishableKey: config.stripe.test.publishableKey,
        secretKeySet: Boolean(config.stripe.test.secretKey),
        secretKeyMasked: mask(config.stripe.test.secretKey),
        webhookSecretSet: Boolean(config.stripe.test.webhookSecret),
        webhookSecretMasked: mask(config.stripe.test.webhookSecret),
      },
      live: {
        publishableKey: config.stripe.live.publishableKey,
        secretKeySet: Boolean(config.stripe.live.secretKey),
        secretKeyMasked: mask(config.stripe.live.secretKey),
        webhookSecretSet: Boolean(config.stripe.live.webhookSecret),
        webhookSecretMasked: mask(config.stripe.live.webhookSecret),
      },
    },
    paystack: {
      test: {
        publicKey: config.paystack.test.publicKey,
        secretKeySet: Boolean(config.paystack.test.secretKey),
        secretKeyMasked: mask(config.paystack.test.secretKey),
      },
      live: {
        publicKey: config.paystack.live.publicKey,
        secretKeySet: Boolean(config.paystack.live.secretKey),
        secretKeyMasked: mask(config.paystack.live.secretKey),
      },
    },
  };
}

export function getActiveStripeKeys(config: PaymentConfig) {
  return config.mode === "LIVE" ? config.stripe.live : config.stripe.test;
}

export function getActivePaystackKeys(config: PaymentConfig) {
  return config.mode === "LIVE" ? config.paystack.live : config.paystack.test;
}
