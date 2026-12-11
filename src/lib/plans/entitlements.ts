import { prisma } from "@/lib/prisma";

export type MenteeEntitlements = {
  planName: string;
  planSlug: string;
  status: string;
  interviewSessions: number;
  projectSessions: number;
  assessmentSessions: number;
  jobAppsPerWeek: number;
  totalSessions: number;
  usedSessions: number;
  remainingSessions: number;
  canBook: boolean;
  reason: string | null;
};

export async function getMenteeEntitlements(
  userId: string,
): Promise<MenteeEntitlements> {
  const [subscription, usedSessions] = await Promise.all([
    prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ["ACTIVE", "TRIALING"] },
      },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.count({
      where: {
        menteeId: userId,
        status: { in: ["PENDING", "ACCEPTED", "COMPLETED"] },
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  if (!subscription?.plan) {
    // Allow 1 introductory session on free desk if no active subscription row exists yet
    const totalSessions = 1;
    const remaining = Math.max(0, totalSessions - usedSessions);
    return {
      planName: "Freemium",
      planSlug: "freemium",
      status: "TRIALING",
      interviewSessions: 1,
      projectSessions: 0,
      assessmentSessions: 0,
      jobAppsPerWeek: 15,
      totalSessions,
      usedSessions,
      remainingSessions: remaining,
      canBook: remaining > 0,
      reason:
        remaining > 0
          ? null
          : "You’ve used your complimentary session. Upgrade your plan to book more mentor sessions.",
    };
  }

  const plan = subscription.plan;
  const totalSessions = Math.max(
    1,
    (plan.interviewSessions || 0) +
      (plan.projectSessions || 0) +
      (plan.assessmentSessions || 0),
  );
  const remaining = Math.max(0, totalSessions - usedSessions);

  return {
    planName: plan.name,
    planSlug: plan.slug,
    status: subscription.status,
    interviewSessions: plan.interviewSessions,
    projectSessions: plan.projectSessions,
    assessmentSessions: plan.assessmentSessions,
    jobAppsPerWeek: plan.jobAppsPerWeek,
    totalSessions,
    usedSessions,
    remainingSessions: remaining,
    canBook: remaining > 0,
    reason:
      remaining > 0
        ? null
        : `You’ve used all ${totalSessions} sessions included in your ${plan.name} plan this month. Upgrade your plan for more sessions.`,
  };
}
