import Link from "next/link";
import { Award, Briefcase, Cpu, Layers, Plus, Trash2 } from "lucide-react";
import {
  createTaxonomyItem,
  deleteTaxonomyItem,
} from "@/app/admin/actions";
import {
  EmptyPanel,
  PageHeader,
  Panel,
  StatusPill,
} from "@/components/ui/Surface";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const tabs = [
  {
    id: "skill",
    label: "Skills",
    singular: "skill",
    hint: "Core competencies shown on both mentor and mentee signup & profile forms.",
    placeholder: "e.g. System Design, Product Strategy, Data Modeling",
    icon: Layers,
  },
  {
    id: "technology",
    label: "Technologies",
    singular: "technology",
    hint: "Languages, frameworks, and tools used for mentor-mentee matching.",
    placeholder: "e.g. TypeScript, AWS, Kubernetes, Figma",
    icon: Cpu,
  },
  {
    id: "industry",
    label: "Industries",
    singular: "industry",
    hint: "Sectors mentors have worked in and companies belong to.",
    placeholder: "e.g. FinTech, Healthcare, SaaS, Energy",
    icon: Briefcase,
  },
  {
    id: "certification",
    label: "Certifications",
    singular: "certification",
    hint: "Credentials and accreditations mentors can highlight on their profile.",
    placeholder: "e.g. AWS Solutions Architect, PMP, CISSP",
    icon: Award,
  },
] as const;

export default async function AdminTaxonomiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const activeTab = tabs.find((t) => t.id === sp.tab) || tabs[0];
  const tab = activeTab.id;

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
  const totalCount =
    skills.length +
    technologies.length +
    industries.length +
    certifications.length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Directory · Signup & Profile Options"
        title="Skills & tags"
        subline="Manage the skills, technologies, industries, and certifications that power mentor and mentee signup forms and matching."
        actions={
          <Link href="/admin/settings" className="btn-secondary text-[12.5px]">
            App settings
          </Link>
        }
      />

      {/* Category cards (clickable tabs) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          const count = lists[t.id].length;
          const isActive = t.id === tab;
          return (
            <Link
              key={t.id}
              href={`/admin/taxonomies?tab=${t.id}`}
              className={cn(
                "group rounded-2xl border p-4 transition",
                isActive
                  ? "border-navy bg-[#141c2c] shadow-[0_8px_24px_rgba(20,28,44,0.14)]"
                  : "border-[#e8e5df] bg-white hover:border-navy/25 hover:shadow-[0_6px_20px_rgba(20,28,44,0.06)]",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-xl",
                    isActive
                      ? "bg-white/12 text-honey"
                      : "bg-[#f4f2ee] text-navy",
                  )}
                >
                  <Icon size={15} />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
                    isActive
                      ? "bg-white/12 text-white"
                      : "bg-[#f4f2ee] text-ink-soft",
                  )}
                >
                  {count}
                </span>
              </div>
              <p
                className={cn(
                  "mt-3 text-[14px] font-semibold",
                  isActive ? "text-white" : "text-navy",
                )}
              >
                {t.label}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[11.5px] leading-snug",
                  isActive ? "text-white/70" : "text-muted",
                )}
              >
                {isActive ? "Currently viewing" : "Click to manage"}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Add new items */}
      <Panel
        title={`Add ${activeTab.label.toLowerCase()}`}
        caption={`${activeTab.hint} Separate multiple entries with commas to add several at once.`}
        badge={<StatusPill tone="navy">{items.length} active</StatusPill>}
      >
        <form
          action={createTaxonomyItem}
          className="flex flex-col gap-3 p-5 sm:flex-row sm:items-end"
        >
          <input type="hidden" name="kind" value={tab} />
          <div className="min-w-0 flex-1">
            <label className="label-field">
              {activeTab.label} name(s) *
            </label>
            <input
              name="name"
              required
              placeholder={activeTab.placeholder}
              className="admin-input w-full"
            />
          </div>
          <SubmitButton
            loadingText="Adding…"
            className="h-10 shrink-0 px-5 text-[13px]"
          >
            <Plus size={14} />
            Add {activeTab.singular}
          </SubmitButton>
        </form>
      </Panel>

      {/* Existing items */}
      <Panel
        title={`${activeTab.label} (${items.length})`}
        caption={`Live on mentor & mentee signup forms. ${totalCount} total options across all four categories.`}
      >
        {items.length === 0 ? (
          <EmptyPanel
            icon={activeTab.icon}
            title={`No ${activeTab.label.toLowerCase()} yet`}
            description={`Add your first ${activeTab.singular} above so mentees and mentors can select it during signup.`}
          />
        ) : (
          <div className="grid gap-2.5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#ece9e3] bg-[#faf9f7] px-3.5 py-2.5 transition hover:border-navy/20 hover:bg-white"
              >
                <span className="truncate text-[13.5px] font-medium text-navy">
                  {item.name}
                </span>
                <form action={deleteTaxonomyItem} className="shrink-0">
                  <input type="hidden" name="kind" value={tab} />
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    aria-label={`Delete ${item.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition hover:bg-[#fbeaea] hover:text-danger"
                  >
                    <Trash2 size={13.5} />
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
