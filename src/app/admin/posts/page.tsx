import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { JobPostStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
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
  createJobPost,
  deleteJobPost,
  updateJobPost,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";

function statusBadge(status: string) {
  if (status === "OPEN") return "admin-badge admin-badge-success";
  if (status === "IN_PROGRESS") return "admin-badge admin-badge-warn";
  return "admin-badge admin-badge-neutral";
}

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const status = sp.status || "all";
  const industryId = sp.industryId || "all";
  const edit = sp.edit;
  const create = sp.create;

  const where: Prisma.JobPostWhereInput = {
    AND: [
      status !== "all" ? { status: status as JobPostStatus } : {},
      industryId !== "all"
        ? { industries: { some: { id: industryId } } }
        : {},
      q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              {
                postedBy: {
                  OR: [
                    { firstName: { contains: q, mode: "insensitive" } },
                    { lastName: { contains: q, mode: "insensitive" } },
                  ],
                },
              },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.JobPostOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { title: "asc" }
        : { createdAt: "desc" };

  const [total, posts, industries, users, editing] = await Promise.all([
    prisma.jobPost.count({ where }),
    prisma.jobPost.findMany({
      where,
      include: { postedBy: true, industries: true },
      orderBy,
      skip,
      take: pageSize,
    }),
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ orderBy: { firstName: "asc" } }),
    edit
      ? prisma.jobPost.findUnique({
          where: { id: edit },
          include: { industries: true },
        })
      : Promise.resolve(null),
  ]);

  const queryState = {
    q: q || undefined,
    status: status !== "all" ? status : undefined,
    industryId: industryId !== "all" ? industryId : undefined,
    sort: sort !== "newest" ? sort : undefined,
    pageSize: String(pageSize),
  };

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Posts"
        description={`${total} post${total === 1 ? "" : "s"}`}
        action={
          <AdminButton href="/admin/posts?create=1" icon={Plus}>
            Add post
          </AdminButton>
        }
      />

      <AdminSideModal
        open={Boolean(create || editing)}
        title={editing ? "Edit post" : "Add post"}
        description="Create or update a community help request."
        closeHref="/admin/posts"
        wide
      >
        <form
          action={editing ? updateJobPost : createJobPost}
          className="flex h-full min-h-0 flex-col"
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <AdminModalBody>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field label="Title" className="sm:col-span-2">
                <input
                  name="title"
                  required
                  defaultValue={editing?.title}
                  className="input-field"
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <textarea
                  name="description"
                  required
                  rows={5}
                  defaultValue={editing?.description}
                  className="input-field"
                />
              </Field>
              <Field label="Status">
                <select
                  name="status"
                  className="input-field"
                  defaultValue={editing?.status || "OPEN"}
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </Field>
              <Field label="Industry">
                <select
                  name="industryId"
                  className="input-field"
                  defaultValue={editing?.industries[0]?.id || ""}
                >
                  <option value="">None</option>
                  {industries.map((industry) => (
                    <option key={industry.id} value={industry.id}>
                      {industry.name}
                    </option>
                  ))}
                </select>
              </Field>
              {!editing && (
                <Field label="Posted by" className="sm:col-span-2">
                  <select name="postedById" className="input-field" defaultValue="">
                    <option value="">Current admin</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} · {user.email}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/posts" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editing ? "Save post" : "Create post"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/posts"
          q={q}
          pageSize={pageSize}
          sort={sort}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "name", label: "Title A–Z" },
          ]}
          filters={[
            {
              name: "status",
              label: "Status",
              value: status,
              options: [
                { value: "all", label: "All statuses" },
                { value: "OPEN", label: "Open" },
                { value: "IN_PROGRESS", label: "In progress" },
                { value: "CLOSED", label: "Closed" },
              ],
            },
            {
              name: "industryId",
              label: "Industry",
              value: industryId,
              options: [
                { value: "all", label: "All industries" },
                ...industries.map((i) => ({ value: i.id, label: i.name })),
              ],
            },
          ]}
        />

        {posts.length === 0 ? (
          <AdminEmpty label="No posts match your filters." />
        ) : (
          <div className="divide-y divide-line">
            {posts.map((post) => (
              <article key={post.id} className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-navy">{post.title}</h2>
                      <span className={statusBadge(post.status)}>{post.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {post.postedBy.firstName} {post.postedBy.lastName} ·{" "}
                      {post.createdAt.toLocaleString("en-GB")}
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                      {post.description}
                    </p>
                    <p className="mt-3 text-xs uppercase tracking-[0.12em] text-honey-deep">
                      {post.industries.map((i) => i.name).join(", ") || "General"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <AdminIconAction
                      href={`/admin/posts?edit=${post.id}`}
                      icon={Pencil}
                      label="Edit"
                    />
                    <form action={deleteJobPost}>
                      <input type="hidden" name="id" value={post.id} />
                      <AdminIconAction
                        type="submit"
                        icon={Trash2}
                        label="Delete"
                        variant="danger"
                      />
                    </form>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <AdminPagination
          basePath="/admin/posts"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
