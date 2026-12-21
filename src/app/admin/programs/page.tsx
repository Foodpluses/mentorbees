import Link from "next/link";
import {
  Award,
  Clock3,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";
import { Suspense } from "react";
import {
  createProgram,
  deleteProgram,
  saveProgramsSection,
  updateProgram,
} from "@/app/admin/programs/actions";
import { Field } from "@/components/admin/AdminForm";
import { ProgramForm } from "@/components/admin/ProgramForm";
import { ProgramResourcesManager } from "@/components/admin/ProgramResourcesManager";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import { getLandingProgramsConfig } from "@/lib/landing/programs-settings";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminProgramsPage() {
  await requireAdmin();
  const [programs, section] = await Promise.all([
    prisma.sessionProgram.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        resources: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      },
    }),
    getLandingProgramsConfig(),
  ]);

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["created", "updated", "deleted", "section"]} />
      </Suspense>

      <PageHeader
        eyebrow="Directory · Programs"
        title="What you get & feature pages"
        subline="Edit the landing “What you get” copy and every program’s rich detail page — use tabs for Basics, Images, Content, and Showcase."
        actions={
          <Link href="/features" className="btn-secondary text-[12.5px]" target="_blank">
            Preview /features
            <ExternalLink size={13} />
          </Link>
        }
      />

      <Panel
        title="Landing section copy"
        caption="Controls the homepage “What you get” heading and the /features index intro."
        badge={<StatusPill tone="navy">Shared across site</StatusPill>}
      >
        <form
          action={saveProgramsSection}
          className="grid gap-4 p-5 sm:grid-cols-2"
        >
          <Field label="Landing eyebrow">
            <input
              name="eyebrow"
              defaultValue={section.eyebrow}
              className="admin-input w-full"
            />
          </Field>
          <Field label="Landing CTA label">
            <input
              name="ctaLabel"
              defaultValue={section.ctaLabel}
              className="admin-input w-full"
            />
          </Field>
          <Field label="Landing title">
            <input
              name="title"
              defaultValue={section.title}
              className="admin-input w-full"
            />
          </Field>
          <Field label="Landing subtitle" className="sm:col-span-2">
            <input
              name="subtitle"
              defaultValue={section.subtitle}
              className="admin-input w-full"
            />
          </Field>
          <Field label="/features page eyebrow">
            <input
              name="indexEyebrow"
              defaultValue={section.indexEyebrow}
              className="admin-input w-full"
            />
          </Field>
          <Field label="/features page title">
            <input
              name="indexTitle"
              defaultValue={section.indexTitle}
              className="admin-input w-full"
            />
          </Field>
          <Field label="/features page subtitle" className="sm:col-span-2">
            <textarea
              name="indexSubtitle"
              rows={2}
              defaultValue={section.indexSubtitle}
              className="admin-input w-full !h-auto py-3"
            />
          </Field>
          <div className="flex justify-end sm:col-span-2">
            <SubmitButton loadingText="Saving section…">
              Save section copy
            </SubmitButton>
          </div>
        </form>
      </Panel>

      <Tray>
        <div className="mb-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={15} className="text-honey-deep" />
            <h2 className="text-[14.5px] font-semibold text-navy">
              Add program / feature
            </h2>
          </div>
          <ProgramForm action={createProgram} sortDefault={programs.length + 1} />
        </div>
      </Tray>

      <div className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Active programs ({programs.length})
        </p>
        {programs.length === 0 ? (
          <div className="mb-card p-8 text-center text-sm text-ink-soft">
            No programs yet. Create your first one above.
          </div>
        ) : (
          programs.map((program) => (
            <Tray key={program.id}>
              <div className="mb-card p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#ece9e3] pb-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-[#ece9e3] bg-[#f4f2ee]">
                      {program.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={program.coverImage}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-muted">
                          No img
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-semibold text-navy">
                          {program.title}
                        </h3>
                        {program.isFeatured ? (
                          <StatusPill tone="warn">
                            <Award size={11} className="mr-1 inline" />
                            Featured
                          </StatusPill>
                        ) : null}
                        <StatusPill tone="neutral">
                          <Clock3 size={11} className="mr-1 inline" />
                          {program.duration || "Flexible"}
                        </StatusPill>
                      </div>
                      <p className="mt-1 text-[12px] text-muted">
                        /features/{program.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/features/${program.slug}`}
                      target="_blank"
                      className="btn-secondary !h-8 !px-3 text-[12px]"
                    >
                      Preview
                      <ExternalLink size={12} />
                    </Link>
                    <form action={deleteProgram}>
                      <input type="hidden" name="id" value={program.id} />
                      <button
                        type="submit"
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-danger transition hover:bg-[#fbeaea]"
                      >
                        <Trash2 size={12.5} />
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
                <ProgramForm
                  action={updateProgram}
                  program={program}
                  sortDefault={program.sortOrder}
                />
                <ProgramResourcesManager
                  programId={program.id}
                  resources={program.resources}
                />
              </div>
            </Tray>
          ))
        )}
      </div>
    </div>
  );
}
