import Link from "next/link";
import {
  createTaxonomyItem,
  deleteTaxonomyItem,
} from "@/app/admin/actions";
import { AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const tabs = [
  { id: "skill", label: "Skills" },
  { id: "technology", label: "Technologies" },
  { id: "industry", label: "Industries" },
  { id: "certification", label: "Certifications" },
] as const;

export default async function AdminTaxonomiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const tab =
    tabs.find((t) => t.id === sp.tab)?.id || ("skill" as const);

  const [skills, technologies, industries, certifications] = await Promise.all([
    prisma.skill.findMany({ orderBy: { name: "asc" } }),
    prisma.technology.findMany({ orderBy: { name: "asc" } }),
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.certification.findMany({ orderBy: { name: "asc" } }),
  ]);

  const lists = {
    skill: skills,
    technology: technologies,
    industry: industries,
    certification: certifications,
  };
  const items = lists[tab];

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Skills & taxonomies"
        description="These power signup chip selectors and mentor/mentee profiles."
        action={
          <Link
            href="/admin/settings"
            className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
          >
            App settings
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/admin/taxonomies?tab=${t.id}`}
            className={cn(
              "rounded-md px-3 py-2 text-[13px] font-semibold",
              tab === t.id
                ? "bg-navy text-white"
                : "border border-line bg-white text-ink-soft",
            )}
            style={tab === t.id ? { color: "#ffffff" } : undefined}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <form
        action={createTaxonomyItem}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-white p-4"
      >
        <input type="hidden" name="kind" value={tab} />
        <Field label={`New ${tab}`} className="min-w-[240px] flex-1">
          <input name="name" required className="admin-input w-full" />
        </Field>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Add
        </button>
      </form>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3"
          >
            <span className="text-sm font-medium text-navy">{item.name}</span>
            <form action={deleteTaxonomyItem}>
              <input type="hidden" name="kind" value={tab} />
              <input type="hidden" name="id" value={item.id} />
              <button type="submit" className="text-[12px] font-semibold text-danger">
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
