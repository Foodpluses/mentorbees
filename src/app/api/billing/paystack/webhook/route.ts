import { createHmac } from "crypto";
import { NextResponse } from "next/server";
import { activatePaidSubscription } from "@/lib/payments/activate";
import {
  getActivePaystackKeys,
  getPaymentConfig,
} from "@/lib/payments/settings";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const config = await getPaymentConfig();
  const keys = getActivePaystackKeys(config);
  if (!keys.secretKey) {
    return NextResponse.json({ error: "Paystack not configured" }, { status: 400 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  const hash = createHmac("sha512", keys.secretKey).update(rawBody).digest("hex");
  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    data?: {
      status?: string;
      amount?: number;
      reference?: string;
      metadata?: {
        userId?: string;
        planId?: string;
        interval?: string;
      };
      customer?: { customer_code?: string };
    };
  };

  if (event.event === "charge.success" && event.data?.status === "success") {
    const meta = event.data.metadata || {};
    if (meta.userId && meta.planId && event.data.reference) {
      await activatePaidSubscription({
        userId: meta.userId,
        planId: meta.planId,
        interval: meta.interval === "BI_ANNUAL" ? "BI_ANNUAL" : "MONTHLY",
        provider: "PAYSTACK",
        mode: config.mode,
        amountCents: event.data.amount || 0,
        externalId: event.data.reference,
        providerCustomerId: event.data.customer?.customer_code,
        metadata: meta,
      });
    }
  }

  return NextResponse.json({ received: true });
}
