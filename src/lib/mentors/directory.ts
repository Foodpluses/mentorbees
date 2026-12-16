import { prisma } from "@/lib/prisma";
import type { MentorCardData } from "@/components/mentors/MentorDirectoryClient";

export async function listMentorCardsForDirectory(
  viewerUserId?: string | null,
): Promise<{ mentors: MentorCardData[]; hasViewerProfile: boolean }> {
  const [rawMentors, viewerProfile] = await Promise.all([
    prisma.mentorProfile.findMany({
      where: { isApproved: true },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            townCity: true,
            country: true,
            lastSeenAt: true,
            reviewsReceived: { select: { rating: true } },
            bookingsAsMentor: {
              where: { status: "COMPLETED" },
              select: { id: true },
            },
          },
        },
        skills: { select: { id: true, name: true } },
        technologies: { select: { id: true, name: true } },
        industries: { select: { id: true, name: true } },
        weeklySlots: { select: { weekday: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 80,
    }),
    viewerUserId
      ? prisma.menteeProfile.findUnique({
          where: { userId: viewerUserId },
          include: {
            skills: { select: { id: true } },
            technologies: { select: { id: true } },
          },
        })
      : Promise.resolve(null),
  ]);

  const viewerSkillIds = new Set(viewerProfile?.skills.map((s) => s.id) || []);
  const viewerTechIds = new Set(
    viewerProfile?.technologies.map((t) => t.id) || [],
  );
  const viewerTotalPrefs = viewerSkillIds.size + viewerTechIds.size;

  const ONLINE_MS = 5 * 60 * 1000;
  const now = Date.now();

  const mentors: MentorCardData[] = rawMentors.map((m) => {
    const reviews = m.user.reviewsReceived;
    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : null;
    const lastSeen = m.user.lastSeenAt?.getTime() ?? 0;
    const isOnline = lastSeen > 0 && now - lastSeen < ONLINE_MS;

    let matchScore: number | null = null;
    if (viewerTotalPrefs > 0) {
      let overlap = 0;
      for (const s of m.skills) if (viewerSkillIds.has(s.id)) overlap += 1;
      for (const t of m.technologies) if (viewerTechIds.has(t.id)) overlap += 1;
      if (overlap > 0) {
        const denom = Math.min(viewerTotalPrefs, 6);
        matchScore = Math.min(99, Math.max(45, Math.round((overlap / denom) * 95)));
      } else {
        matchScore = 0;
      }
    }

    const weekdays = [...new Set(m.weeklySlots.map((s) => s.weekday))].sort(
      (a, b) => a - b,
    );

    return {
      id: m.id,
      userId: m.userId,
      firstName: m.user.firstName,
      lastName: m.user.lastName,
      designation: m.designation || "Senior Mentor",
      companyWorked: m.companyWorked,
      bio:
        m.bio ||
        "Vetted practitioner ready to help with interviews, live project demos, and career moves.",
      townCity: m.user.townCity,
      country: m.user.country,
      hourlyRate: Number(m.hourlyRate),
      rateCurrency: m.rateCurrency,
      yearsExperience: m.yearsExperience,
      isFeatured: m.isFeatured,
      skills: m.skills.map((s) => s.name),
      technologies: m.technologies.map((t) => t.name),
      industries: m.industries.map((i) => i.name),
      avgRating,
      reviewCount: reviews.length,
      completedSessions: m.user.bookingsAsMentor.length,
      weekdays,
      matchScore,
      isOnline,
    };
  });

  return { mentors, hasViewerProfile: viewerTotalPrefs > 0 };
}
