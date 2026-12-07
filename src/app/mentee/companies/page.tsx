import { prisma } from "@/lib/prisma";
import { CompaniesBrowser } from "@/components/mentee/CompaniesBrowser";

export const dynamic = "force-dynamic";

export default async function MenteeCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;

  const [companies, industries, questions] = await Promise.all([
    prisma.company.findMany({
      include: { industry: true },
      orderBy: { name: "asc" },
    }),
    prisma.industry.findMany({
      where: { companies: { some: {} } },
      include: {
        companies: { select: { id: true, name: true, slug: true }, orderBy: { name: "asc" } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.interviewQuestion.findMany({
      include: { company: { select: { id: true, name: true } } },
      orderBy: { uploadedAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] text-muted">Dashboard / Companies</p>
        <h1 className="mt-1 font-display text-3xl text-navy">Companies</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Explore employers alphabetically, by industry, or through shared interview questions.
        </p>
      </div>

      <CompaniesBrowser
        companies={companies}
        industries={industries}
        questions={questions.map((item) => ({
          ...item,
          interviewDate: item.interviewDate?.toISOString() || null,
          uploadedAt: item.uploadedAt.toISOString(),
        }))}
        initialTab={sp.tab || "names"}
        requested={sp.requested === "1"}
      />
    </div>
  );
}
