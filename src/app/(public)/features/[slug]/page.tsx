import { notFound } from "next/navigation";
import { FeatureProgramDetail } from "@/components/landing/FeatureProgramDetail";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FeatureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [program, session] = await Promise.all([
    prisma.sessionProgram.findUnique({
      where: { slug },
      include: {
        resources: {
          where: { published: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    }),
    auth(),
  ]);
  if (!program) notFound();

  const related = await prisma.sessionProgram.findMany({
    where: { slug: { not: slug } },
    orderBy: { sortOrder: "asc" },
    take: 3,
  });

  const signedIn = Boolean(session?.user);
  const resources = program.resources.map((r) => {
    if (r.visibility === "members" && !signedIn) {
      return {
        ...r,
        url: null,
        notes: null,
        fileName: null,
      };
    }
    return r;
  });

  return (
    <FeatureProgramDetail
      program={program}
      related={related}
      resources={resources}
      signedIn={signedIn}
    />
  );
}
