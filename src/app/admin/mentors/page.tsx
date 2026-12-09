import Link from "next/link";
import { CheckCircle2, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";
import { parseListParams } from "@/lib/admin-query";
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
import {
  deleteMentor,
  toggleMentorApprove,
  updateMentor,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminMentorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const status = sp.status || "all";
  const edit = sp.edit;

  const where: Prisma.MentorProfileWhereInput = {
    AND: [
      status === "approved"
        ? { isApproved: true }
        : status === "pending"
          ? { isApproved: false }
          : status === "featured"
            ? { isFeatured: true }
            : {},
      q
        ? {
            OR: [
              { designation: { contains: q, mode: "insensitive" } },
              { bio: { contains: q, mode: "insensitive" } },
              { user: { firstName: { contains: q, mode: "insensitive" } } },
              { user: { lastName: { contains: q, mode: "insensitive" } } },
              { user: { email: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.MentorProfileOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { user: { firstName: "asc" } }
        : { createdAt: "desc" };

  const [total, mentors, editing] = await Promise.all([
    prisma.mentorProfile.count({ where }),
    prisma.mentorProfile.findMany({
      where,
      include: { user: true, skills: true },
      orderBy,
      skip,
      take: pageSize,
    }),
    edit
      ? prisma.mentorProfile.findUnique({
          where: { id: edit },
          include: { user: true },
        })
      : Promise.resolve(null),
  ]);

  const queryState = {
    q: q || undefined,
    status: status !== "all" ? status : undefined,
    sort: sort !== "newest" ? sort : undefined,
    pageSize: String(pageSize),
  };

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Mentors"
        description={`${total} mentor profile${total === 1 ? "" : "s"}`}
        action={
          <AdminButton href="/admin/users?create=1" icon={Plus} variant="secondary">
            Add via Users
          </AdminButton>
        }
      />

      <AdminSideModal
        open={Boolean(editing)}
        title={
          editing
            ? `Edit ${editing.user.firstName} ${editing.user.lastName}`
            : "Edit mentor"
        }
        description="Update profile, rates, and visibility."
        closeHref="/admin/mentors"
        wide
      >
        {editing && (
          <form action={updateMentor} className="flex h-full min-h-0 flex-col">
            <input type="hidden" name="id" value={editing.id} />
            <AdminModalBody>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Designation">
                  <input
                    name="designation"
                    defaultValue={editing.designation || ""}
                    className="input-field"
                  />
                </Field>
                <Field label="Hourly rate">
                  <input
                    name="hourlyRate"
                    type="number"
                    step="0.01"
                    defaultValue={Number(editing.hourlyRate)}
                    className="input-field"
                  />
                </Field>
                <Field label="Years experience">
                  <input
                    name="yearsExperience"
                    type="number"
                    defaultValue={editing.yearsExperience}
                    className="input-field"
                  />
                </Field>
                <Field label="Availability">
                  <input
                    name="availability"
                    defaultValue={editing.availability || ""}
                    className="input-field"
                  />
                </Field>
                <Field label="Company worked">
                  <input
                    name="companyWorked"
                    defaultValue={editing.companyWorked || ""}
                    className="input-field"
                  />
                </Field>
                <Field label="Town / City">
                  <input
                    name="townCity"
                    defaultValue={editing.user.townCity || ""}
                    className="input-field"
                  />
                </Field>
                <Field label="Country">
                  <input
                    name="country"
                    defaultValue={editing.user.country || ""}
                    className="input-field"
                  />
                </Field>
                <Field label="Approved">
                  <select
                    name="isApproved"
                    defaultValue={String(editing.isApproved)}
                    className="input-field"
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </Field>
                <Field label="Featured">
                  <select
                    name="isFeatured"
                    defaultValue={String(editing.isFeatured)}
                    className="input-field"
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </Field>
                <Field label="Bio" className="sm:col-span-2">
                  <textarea
                    name="bio"
                    rows={4}
                    defaultValue={editing.bio || ""}
                    className="input-field"
                  />
                </Field>
              </div>
            </AdminModalBody>
            <AdminModalActions>
              <AdminButton href="/admin/mentors" variant="secondary">
                Cancel
              </AdminButton>
              <AdminButton type="submit">Save mentor</AdminButton>
            </AdminModalActions>
          </form>
        )}
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/mentors"
          q={q}
          pageSize={pageSize}
          sort={sort}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "name", label: "Name A–Z" },
          ]}
          filters={[
            {
              name: "status",
              label: "Status",
              value: status,
              options: [
                { value: "all", label: "All" },
                { value: "approved", label: "Approved" },
                { value: "pending", label: "Pending" },
                { value: "featured", label: "Featured" },
              ],
            },
          ]}
        />

        <div className="overflow-x-auto overscroll-x-contain">
          {mentors.length === 0 ? (
            <AdminEmpty label="No mentors match your filters." />
          ) : (
            <table className="admin-table admin-table-sticky min-w-[920px]">
              <thead>
                <tr>
                  <th>Mentor</th>
                  <th>Rate &amp; Experience</th>
                  <th>Skills</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {mentors.map((mentor) => (
                  <tr key={mentor.id} className="group">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f0ec] text-[11.5px] font-semibold text-navy">
                          {initials(mentor.user.firstName, mentor.user.lastName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy">
                            {mentor.user.firstName} {mentor.user.lastName}
                          </p>
                          <p className="truncate text-[12px] text-muted">
                            {mentor.designation || "Mentor"}
                            {mentor.companyWorked ? ` · ${mentor.companyWorked}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="font-semibold text-navy tabular-nums">
                        {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr
                      </p>
                      <p className="text-[12px] text-muted tabular-nums">
                        {mentor.yearsExperience} yrs exp
                      </p>
                    </td>
                    <td>
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {mentor.skills.length > 0 ? (
                          mentor.skills.slice(0, 3).map((s) => (
                            <span
                              key={s.id}
                              className="rounded-full bg-[#f2f0ec] px-2 py-0.5 text-[11px] font-medium text-ink-soft"
                            >
                              {s.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[12px] text-muted">—</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            mentor.isApproved
                              ? "admin-badge admin-badge-success"
                              : "admin-badge admin-badge-warn"
                          }
                        >
                          {mentor.isApproved ? "Approved" : "Pending"}
                        </span>
                        {mentor.isFeatured && (
                          <span className="admin-badge admin-badge-mentor">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <AdminIconAction
                          href={`/admin/mentors?edit=${mentor.id}`}
                          icon={Pencil}
                          label="Edit"
                        />
                        <form action={toggleMentorApprove}>
                          <input type="hidden" name="id" value={mentor.id} />
                          <input
                            type="hidden"
                            name="approved"
                            value={String(mentor.isApproved)}
                          />
                          <AdminIconAction
                            type="submit"
                            icon={mentor.isApproved ? EyeOff : CheckCircle2}
                            label={mentor.isApproved ? "Unpublish" : "Approve"}
                          />
                        </form>
                        <form action={deleteMentor}>
                          <input type="hidden" name="id" value={mentor.id} />
                          <AdminIconAction
                            type="submit"
                            icon={Trash2}
                            label="Delete"
                            variant="danger"
                          />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <AdminPagination
          basePath="/admin/mentors"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
