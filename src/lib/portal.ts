import { prisma } from "@/lib/prisma";

export type ActivePortal = "mentor" | "mentee";

export async function getUserPortalFlags(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      mentorProfile: { select: { id: true } },
      menteeProfile: { select: { id: true } },
    },
  });
  return {
    hasMentor: Boolean(user?.mentorProfile) || user?.role === "ADMIN",
    hasMentee: Boolean(user?.menteeProfile) || user?.role === "ADMIN",
    role: user?.role,
  };
}

/** Ensure mentors (and admins acting as mentors) always have a mentee desk. */
export async function ensureMenteeProfileForMentor(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      mentorProfile: { select: { id: true, skills: { select: { id: true } } } },
      menteeProfile: { select: { id: true } },
      subscriptions: { select: { id: true }, take: 1 },
    },
  });
  if (!user) return null;
  if (!user.mentorProfile && user.role !== "ADMIN") return user.menteeProfile;

  if (!user.menteeProfile) {
    const skillIds = user.mentorProfile?.skills.map((s) => s.id) || [];
    await prisma.menteeProfile.create({
      data: {
        userId: user.id,
        skills: skillIds.length
          ? { connect: skillIds.map((id) => ({ id })) }
          : undefined,
      },
    });
  }

  if (user.subscriptions.length === 0) {
    const freemium = await prisma.plan.findUnique({
      where: { slug: "freemium" },
    });
    if (freemium) {
      const trialEnds = new Date();
      trialEnds.setDate(trialEnds.getDate() + 7);
      await prisma.subscription.create({
        data: {
          userId: user.id,
          planId: freemium.id,
          status: "TRIALING",
          trialEndsAt: trialEnds,
          currentPeriodEnd: trialEnds,
        },
      });
    }
  }

  return prisma.menteeProfile.findUnique({ where: { userId } });
}

export function defaultActivePortal(flags: {
  hasMentor: boolean;
  hasMentee: boolean;
  role?: string | null;
}): ActivePortal {
  if (flags.role === "MENTOR" && flags.hasMentor) return "mentor";
  if (flags.hasMentor && !flags.hasMentee) return "mentor";
  return "mentee";
}
