import { notFound } from "next/navigation";
import { FeatureProgramDetail } from "@/components/landing/FeatureProgramDetail";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FeatureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await prisma.sessionProgram.findUnique({ where: { slug } });
  if (!program) notFound();

  const related = await prisma.sessionProgram.findMany({
    where: { slug: { not: slug } },
    orderBy: { sortOrder: "asc" },
    take: 3,
  });

  return (
    <FeatureProgramDetail
      program={program}
      related={related}
    />
  );
}
