import { Award, Clock3, Plus, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { createProgram, deleteProgram, updateProgram } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminProgramsPage() {
  await requireAdmin();
  const programs = await prisma.sessionProgram.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["created", "updated", "deleted"]} />
      </Suspense>

      <AdminSectionHeader
        title="Programs"
        description="Manage structured mentoring programs displayed on the landing page, Features, and Mentee Services."
      />

      {/* Create new program */}
      <section className="mb-tray p-1.5">
        <div className="mb-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={15} className="text-honey-deep" />
            <h2 className="text-[14px] font-semibold text-navy">
              Add program
            </h2>
          </div>
          <form action={createProgram} className="grid gap-3.5 sm:grid-cols-2">
            <Field label="Title *">
              <input
                name="title"
                required
                placeholder="e.g. Mock Panel Interview"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Slug (optional)">
              <input
                name="slug"
                placeholder="auto-generated-from-title"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Duration">
              <input
                name="duration"
                placeholder="e.g. 60 mins"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Sort order">
              <input
                name="sortOrder"
                type="number"
                defaultValue={programs.length + 1}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Short summary *" className="sm:col-span-2">
              <input
                name="summary"
                required
                placeholder="One-line summary shown on landing cards"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Full details" className="sm:col-span-2">
              <textarea
                name="body"
                rows={3}
                placeholder="What mentees cover and walk away with…"
                className="admin-input w-full"
              />
            </Field>
            <div className="flex items-center justify-between gap-4 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-navy">
                <input
                  type="checkbox"
                  name="isFeatured"
                  className="h-4 w-4 rounded border-line"
                />
                Feature in “Featured Sessions” showcase
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-[12.5px] font-semibold text-white transition hover:bg-navy-deep"
                style={{ color: "#ffffff" }}
              >
                <Plus size={14} />
                Create program
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Existing programs */}
      <section className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Active programs ({programs.length})
        </p>

        {programs.length === 0 ? (
          <div className="mb-card p-8 text-center text-sm text-ink-soft">
            No programs yet. Create your first one above.
          </div>
        ) : (
          <div className="grid gap-4">
            {programs.map((program) => (
              <div key={program.id} className="mb-tray p-1.5">
                <div className="mb-card p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-navy">
                        #{program.sortOrder}
                      </span>
                      <h3 className="text-[15px] font-semibold text-navy">
                        {program.title}
                      </h3>
                      {program.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-honey/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-navy">
                          <Award size={11} />
                          Featured
                        </span>
                      ) : null}
                      {program.duration ? (
                        <span className="inline-flex items-center gap-1 text-[11.5px] text-muted">
                          <Clock3 size={11.5} />
                          {program.duration}
                        </span>
                      ) : null}
                    </div>
                    <form action={deleteProgram}>
                      <input type="hidden" name="id" value={program.id} />
                      <button
                        type="submit"
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 text-[11.5px] font-medium text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 size={12.5} />
                        Delete
                      </button>
                    </form>
                  </div>

                  <form
                    action={updateProgram}
                    className="grid gap-3.5 sm:grid-cols-2"
                  >
                    <input type="hidden" name="id" value={program.id} />
                    <Field label="Title">
                      <input
                        name="title"
                        required
                        defaultValue={program.title}
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Slug">
                      <input
                        name="slug"
                        required
                        defaultValue={program.slug}
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Duration">
                      <input
                        name="duration"
                        defaultValue={program.duration || ""}
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Sort order">
                      <input
                        name="sortOrder"
                        type="number"
                        defaultValue={program.sortOrder}
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Summary" className="sm:col-span-2">
                      <input
                        name="summary"
                        required
                        defaultValue={program.summary}
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Full details" className="sm:col-span-2">
                      <textarea
                        name="body"
                        rows={2}
                        defaultValue={program.body}
                        className="admin-input w-full"
                      />
                    </Field>
                    <div className="flex items-center justify-between gap-4 sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-[13px] font-medium text-navy">
                        <input
                          type="checkbox"
                          name="isFeatured"
                          defaultChecked={program.isFeatured}
                          className="h-4 w-4 rounded border-line"
                        />
                        Featured on homepage
                      </label>
                      <button
                        type="submit"
                        className="inline-flex h-8.5 items-center rounded-full bg-navy px-4 text-[12px] font-semibold text-white transition hover:bg-navy-deep"
                        style={{ color: "#ffffff" }}
                      >
                        Save changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
