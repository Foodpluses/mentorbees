import Link from "next/link";
import { Building2, HelpCircle, Layers, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CompaniesBrowser } from "@/components/mentee/CompaniesBrowser";
import { MetricTile, PageHeader } from "@/components/ui/Surface";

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
        companies: {
          select: { id: true, name: true, slug: true },
          orderBy: { name: "asc" },
        },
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
      <PageHeader
        eyebrow="Mentee Workspace · Companies"
        title="Companies & Interview Bank"
        subline="Research target employers alphabetically, explore by sector, and review community-shared interview questions."
        actions={
          <Link href="/mentee/mentors" className="btn-secondary">
            <Users size={14} />
            Browse mentors
          </Link>
        }
      />

      <div
        className="mb-in grid gap-3 sm:grid-cols-3"
        style={{ ["--mb-delay" as string]: "40ms" }}
      >
        <MetricTile
          label="Employers indexed"
          value={companies.length}
          hint="A–Z directory"
          icon={Building2}
        />
        <MetricTile
          label="Industries covered"
          value={industries.length}
          hint="Active sectors"
          icon={Layers}
          accent="honey"
        />
        <MetricTile
          label="Interview questions"
          value={questions.length}
          hint="Shared prompts"
          icon={HelpCircle}
          accent="success"
        />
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
