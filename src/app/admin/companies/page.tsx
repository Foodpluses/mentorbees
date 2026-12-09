import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Prisma } from "@prisma/client";
import {
  createCompany,
  createInterviewQuestion,
  deleteCompany,
  deleteInterviewQuestion,
  updateCompany,
} from "@/app/admin/actions";
import {
  AdminButton,
  AdminCard,
  AdminIconAction,
  AdminSectionHeader,
  Field,
} from "@/components/admin/AdminForm";
import {
  AdminEmpty,
  AdminFilters,
  AdminPagination,
} from "@/components/admin/AdminTableControls";
import {
  AdminModalActions,
  AdminModalBody,
  AdminSideModal,
} from "@/components/admin/AdminSideModal";
import { parseListParams } from "@/lib/admin-query";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const edit = sp.edit;
  const create = sp.create;

  const where: Prisma.CompanyWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { slug: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const orderBy: Prisma.CompanyOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { name: "asc" }
        : { createdAt: "desc" };

  const [total, companies, industries, editing] = await Promise.all([
    prisma.company.count({ where }),
    prisma.company.findMany({
      where,
      include: {
        industry: true,
        _count: { select: { interviewQuestions: true } },
      },
      orderBy,
      skip,
      take: pageSize,
    }),
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    edit
      ? prisma.company.findUnique({
          where: { id: edit },
          include: {
            interviewQuestions: { orderBy: { uploadedAt: "desc" } },
          },
        })
      : Promise.resolve(null),
  ]);

  const queryState = {
    q: q || undefined,
    sort: sort !== "newest" ? sort : undefined,
    pageSize: String(pageSize),
  };

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Companies"
        description={`${total} compan${total === 1 ? "y" : "ies"} in the interview bank`}
        action={
          <AdminButton href="/admin/companies?create=1" icon={Plus}>
            Add company
          </AdminButton>
        }
      />

      <AdminSideModal
        open={Boolean(create || editing)}
        title={editing ? `Edit ${editing.name}` : "New company"}
        closeHref="/admin/companies"
      >
        <form action={editing ? updateCompany : createCompany}>
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <AdminModalBody>
            <div className="space-y-4">
              <Field label="Name">
                <input
                  name="name"
                  required
                  defaultValue={editing?.name || ""}
                  className="admin-input w-full"
                />
              </Field>
              <Field label="Slug">
                <input
                  name="slug"
                  defaultValue={editing?.slug || ""}
                  className="admin-input w-full"
                  placeholder="auto from name if blank"
                />
              </Field>
              <Field label="Website">
                <input
                  name="website"
                  defaultValue={editing?.website || ""}
                  className="admin-input w-full"
                />
              </Field>
              <Field label="Industry">
                <select
                  name="industryId"
                  defaultValue={editing?.industryId || ""}
                  className="admin-input w-full"
                >
                  <option value="">—</option>
                  {industries.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Notes">
                <textarea
                  name="notes"
                  rows={3}
                  defaultValue={editing?.notes || ""}
                  className="admin-input w-full"
                />
              </Field>
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Save company
            </button>
          </AdminModalActions>
        </form>

        {editing ? (
          <div className="border-t border-line px-5 py-5">
            <h3 className="text-sm font-semibold text-navy">
              Interview questions ({editing.interviewQuestions.length})
            </h3>
            <ul className="mt-3 space-y-2">
              {editing.interviewQuestions.map((qItem) => (
                <li
                  key={qItem.id}
                  className="flex items-start justify-between gap-3 rounded-md border border-line px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-medium text-navy">{qItem.title}</p>
                    <p className="mt-1 line-clamp-2 text-[12px] text-ink-soft">
                      {qItem.prompt}
                    </p>
                  </div>
                  <form action={deleteInterviewQuestion}>
                    <input type="hidden" name="id" value={qItem.id} />
                    <input type="hidden" name="companyId" value={editing.id} />
                    <button type="submit" className="text-[12px] text-danger">
                      Delete
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <form action={createInterviewQuestion} className="mt-4 space-y-3">
              <input type="hidden" name="companyId" value={editing.id} />
              <Field label="Question title">
                <input name="title" required className="admin-input w-full" />
              </Field>
              <Field label="Prompt">
                <textarea name="prompt" required rows={3} className="admin-input w-full" />
              </Field>
              <Field label="Sample answer">
                <textarea name="sampleAnswer" rows={3} className="admin-input w-full" />
              </Field>
              <Field label="Interview date">
                <input name="interviewDate" type="date" className="admin-input w-full" />
              </Field>
              <label className="flex items-center gap-2 text-sm text-navy">
                <input type="checkbox" name="extraDetailsLocked" defaultChecked />
                Lock extra details
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
              >
                Add question
              </button>
            </form>
          </div>
        ) : null}
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/companies"
          q={q}
          sort={sort}
          pageSize={pageSize}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "name", label: "Name A–Z" },
          ]}
        />
        {companies.length === 0 ? (
          <AdminEmpty label="No companies yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-[13px]">
              <thead className="border-b border-line bg-[#fafbfc] text-[11px] uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Company</th>
                  <th className="px-4 py-3 font-semibold">Industry</th>
                  <th className="px-4 py-3 font-semibold">Questions</th>
                  <th className="px-4 py-3 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.id} className="border-b border-line/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-navy">{c.name}</div>
                      <div className="text-[12px] text-muted">{c.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {c.industry?.name || "—"}
                    </td>
                    <td className="px-4 py-3">{c._count.interviewQuestions}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <AdminIconAction
                          href={`/admin/companies?edit=${c.id}`}
                          label="Edit"
                          icon={Pencil}
                        />
                        <form action={deleteCompany}>
                          <input type="hidden" name="id" value={c.id} />
                          <AdminIconAction
                            type="submit"
                            label="Delete"
                            icon={Trash2}
                            variant="danger"
                          />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={page}
          pageSize={pageSize}
          total={total}
          basePath="/admin/companies"
          params={queryState}
        />
      </AdminCard>

      <p className="text-[12px] text-muted">
        <Link href="/admin/settings" className="font-semibold text-navy">
          App settings
        </Link>{" "}
        · manage SMTP, OTP, and taxonomies from one place.
      </p>
    </div>
  );
}
