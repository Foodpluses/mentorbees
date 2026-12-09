import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createStripeCheckout,
  initializePaystack,
  planAmountToUsdCents,
  requirePaymentsReady,
  toUserFacingPaymentError,
} from "@/lib/payments/provider";
import { switchToFreePlan } from "@/lib/payments/activate";
import { priceCheckout } from "@/lib/plans/pricing";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    const mentee = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (!mentee) {
      return NextResponse.json(
        { error: "Only mentee desks can upgrade plans" },
        { status: 403 },
      );
    }
  }

  const body = (await req.json().catch(() => null)) as {
    planSlug?: string;
    interval?: "MONTHLY" | "BI_ANNUAL";
    couponCode?: string;
  } | null;

  const planSlug = body?.planSlug?.trim();
  const interval = body?.interval === "BI_ANNUAL" ? "BI_ANNUAL" : "MONTHLY";
  if (!planSlug) {
    return NextResponse.json({ error: "planSlug required" }, { status: 400 });
  }

  const plan = await prisma.plan.findUnique({ where: { slug: planSlug } });
  if (!plan || !plan.isActive) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const origin = new URL(req.url).origin;
  const successUrl = `${origin}/mentee/membership?upgraded=1`;
  const cancelUrl = `${origin}/mentee/pricing?cancelled=1`;

  if (plan.isFree) {
    await switchToFreePlan({
      userId: session.user.id,
      planId: plan.id,
      interval,
    });
    return NextResponse.json({ ok: true, free: true, redirectUrl: successUrl });
  }

  const priced = await priceCheckout({
    plan,
    interval,
    couponCode: body?.couponCode,
    userId: session.user.id,
  });
  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: 400 });
  }

  const amountCents = planAmountToUsdCents(
    priced.amount,
    plan.currency,
    plan.isFree,
  );
  if (amountCents <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const metadata = {
    planSlug: plan.slug,
    couponCode: priced.coupon?.code || null,
    couponId: priced.coupon?.id || null,
    listAmount: priced.amount,
  };

  try {
    const { config, provider, mode } = await requirePaymentsReady();

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        planId: plan.id,
        amountCents,
        currency: "USD",
        provider,
        mode,
        status: "PENDING",
        interval,
        metadata,
      },
    });

    if (provider === "STRIPE") {
      const checkout = await createStripeCheckout({
        config,
        email: session.user.email,
        userId: session.user.id,
        planId: plan.id,
        planName: plan.name,
        planSlug: plan.slug,
        interval,
        amountCents,
        successUrl: `${successUrl}&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl,
        couponId: priced.coupon?.id,
        couponCode: priced.coupon?.code,
      });
      await prisma.payment.update({
        where: { id: payment.id },
        data: { externalId: checkout.id },
      });
      return NextResponse.json({
        ok: true,
        provider: "STRIPE",
        redirectUrl: checkout.url,
      });
    }

    const paystack = await initializePaystack({
      config,
      email: session.user.email,
      userId: session.user.id,
      planId: plan.id,
      planSlug: plan.slug,
      interval,
      amountCents,
      callbackUrl: `${origin}/api/billing/paystack/callback`,
      couponId: priced.coupon?.id,
      couponCode: priced.coupon?.code,
    });
    await prisma.payment.update({
      where: { id: payment.id },
      data: { externalId: paystack.reference },
    });
    return NextResponse.json({
      ok: true,
      provider: "PAYSTACK",
      redirectUrl: paystack.authorization_url,
    });
  } catch (err) {
    console.error("[billing/checkout]", err);
    return NextResponse.json(
      { error: toUserFacingPaymentError(err) },
      { status: 400 },
    );
  }
}
