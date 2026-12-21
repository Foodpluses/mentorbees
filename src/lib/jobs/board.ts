import { prisma } from "@/lib/prisma";
import type { JobBoardPost } from "@/components/jobs/JobBoard";

export async function loadJobBoard(viewerId?: string | null): Promise<JobBoardPost[]> {
  const [posts, interests] = await Promise.all([
    prisma.jobPost.findMany({
      where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
      include: {
        postedBy: { select: { id: true, firstName: true, lastName: true } },
        skills: { select: { name: true } },
        technologies: { select: { name: true } },
        industries: { select: { name: true } },
        attachments: {
          select: {
            id: true,
            fileName: true,
            fileUrl: true,
            mimeType: true,
            sizeBytes: true,
          },
        },
        _count: { select: { interests: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 100,
    }),
    viewerId
      ? prisma.jobInterest.findMany({
          where: { mentorId: viewerId },
          select: { jobPostId: true, status: true },
        })
      : Promise.resolve([]),
  ]);

  const byPost = new Map(interests.map((i) => [i.jobPostId, i.status] as const));

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    description: post.description,
    duration: post.duration,
    status: post.status,
    createdAt: post.createdAt.toISOString(),
    postedBy: post.postedBy,
    skills: post.skills,
    technologies: post.technologies,
    industries: post.industries,
    attachments: post.attachments,
    applicantCount: post._count.interests,
    interestStatus: byPost.get(post.id) || null,
    isOwn: Boolean(viewerId && post.postedBy.id === viewerId),
  }));
}
