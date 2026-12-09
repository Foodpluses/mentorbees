import { NextResponse } from "next/server";
import { activatePaidSubscription } from "@/lib/payments/activate";
import { verifyPaystack } from "@/lib/payments/provider";
import { getPaymentConfig } from "@/lib/payments/settings";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref");
  const origin = url.origin;
  const fail = NextResponse.redirect(`${origin}/mentee/pricing?cancelled=1`);

  if (!reference) return fail;

  const config = await getPaymentConfig();
  const verified = await verifyPaystack(reference, config);
  if (!verified || verified.status !== "success") {
    return NextResponse.redirect(`${origin}/mentee/membership?failed=1`);
  }

  const meta = verified.metadata || {};
  if (meta.userId && meta.planId) {
    await activatePaidSubscription({
      userId: meta.userId,
      planId: meta.planId,
      interval: meta.interval === "BI_ANNUAL" ? "BI_ANNUAL" : "MONTHLY",
      provider: "PAYSTACK",
      mode: config.mode,
      amountCents: verified.amount,
      externalId: verified.reference,
      providerCustomerId: verified.customer?.customer_code,
      metadata: meta,
    });
  }

  return NextResponse.redirect(`${origin}/mentee/membership?upgraded=1`);
}
