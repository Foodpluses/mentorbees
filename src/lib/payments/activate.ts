import type { PaymentMode, PaymentProvider, SubscriptionInterval } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { periodEndFromInterval } from "@/lib/payments/provider";

export async function activatePaidSubscription(params: {
  userId: string;
  planId: string;
  interval: SubscriptionInterval;
  provider: PaymentProvider;
  mode: PaymentMode;
  amountCents: number;
  externalId: string;
  providerCustomerId?: string | null;
  providerSubId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const now = new Date();
  const periodEnd = periodEndFromInterval(params.interval, now);

  const existingPayment = await prisma.payment.findFirst({
    where: { externalId: params.externalId, provider: params.provider },
  });
  if (existingPayment?.status === "SUCCEEDED") {
    return { alreadyProcessed: true as const };
  }

  await prisma.$transaction(async (tx) => {
    let paymentId = existingPayment?.id;
    const mergedMeta = {
      ...((existingPayment?.metadata as Record<string, unknown> | null) || {}),
      ...(params.metadata || {}),
    };

    if (existingPayment) {
      await tx.payment.update({
        where: { id: existingPayment.id },
        data: {
          status: "SUCCEEDED",
          planId: params.planId,
          amountCents: params.amountCents,
          interval: params.interval,
          metadata: mergedMeta as object,
        },
      });
    } else {
      const created = await tx.payment.create({
        data: {
          userId: params.userId,
          planId: params.planId,
          amountCents: params.amountCents,
          currency: "USD",
          provider: params.provider,
          mode: params.mode,
          status: "SUCCEEDED",
          externalId: params.externalId,
          interval: params.interval,
          metadata: mergedMeta as object,
        },
      });
      paymentId = created.id;
    }

    const current = await tx.subscription.findFirst({
      where: { userId: params.userId },
      orderBy: { createdAt: "desc" },
    });

    if (current) {
      await tx.subscription.update({
        where: { id: current.id },
        data: {
          planId: params.planId,
          interval: params.interval,
          status: "ACTIVE",
          trialEndsAt: null,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
          provider: params.provider,
          providerCustomerId: params.providerCustomerId || current.providerCustomerId,
          providerSubId: params.providerSubId || current.providerSubId,
          providerRef: params.externalId,
        },
      });
    } else {
      await tx.subscription.create({
        data: {
          userId: params.userId,
          planId: params.planId,
          interval: params.interval,
          status: "ACTIVE",
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          provider: params.provider,
          providerCustomerId: params.providerCustomerId || undefined,
          providerSubId: params.providerSubId || undefined,
          providerRef: params.externalId,
        },
      });
    }

    const couponId =
      typeof mergedMeta.couponId === "string" ? mergedMeta.couponId : null;
    if (couponId) {
      const prior = await tx.couponRedemption.findUnique({
        where: {
          couponId_userId: { couponId, userId: params.userId },
        },
      });
      if (!prior) {
        await tx.couponRedemption.create({
          data: {
            couponId,
            userId: params.userId,
            paymentId: paymentId || null,
          },
        });
        await tx.coupon.update({
          where: { id: couponId },
          data: { redemptionCount: { increment: 1 } },
        });
      }
    }
  });

  return { alreadyProcessed: false as const };
}

export async function switchToFreePlan(params: {
  userId: string;
  planId: string;
  interval: SubscriptionInterval;
}) {
  const now = new Date();
  const periodEnd = periodEndFromInterval(params.interval, now);
  const current = await prisma.subscription.findFirst({
    where: { userId: params.userId },
    orderBy: { createdAt: "desc" },
  });
  if (current) {
    await prisma.subscription.update({
      where: { id: current.id },
      data: {
        planId: params.planId,
        interval: params.interval,
        status: "ACTIVE",
        trialEndsAt: null,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        provider: null,
        providerRef: null,
      },
    });
  } else {
    await prisma.subscription.create({
      data: {
        userId: params.userId,
        planId: params.planId,
        interval: params.interval,
        status: "ACTIVE",
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
    });
  }
}
