import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { activatePaidSubscription } from "@/lib/payments/activate";
import { createStripeClient } from "@/lib/payments/provider";
import {
  getActiveStripeKeys,
  getPaymentConfig,
} from "@/lib/payments/settings";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const config = await getPaymentConfig();
  const keys = getActiveStripeKeys(config);
  if (!keys.webhookSecret || !keys.secretKey) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 400 });
  }

  const stripe = createStripeClient(config);
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, keys.webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const planId = session.metadata?.planId;
    const interval =
      session.metadata?.interval === "BI_ANNUAL" ? "BI_ANNUAL" : "MONTHLY";
    if (userId && planId) {
      await activatePaidSubscription({
        userId,
        planId,
        interval,
        provider: "STRIPE",
        mode: config.mode,
        amountCents: session.amount_total || 0,
        externalId: session.id,
        providerCustomerId:
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id,
        metadata: session.metadata || undefined,
      });
    }
  }

  return NextResponse.json({ received: true });
}
