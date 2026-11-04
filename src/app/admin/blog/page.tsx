import Link from "next/link";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { Prisma } from "@prisma/client";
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
  createBlogPost,
  deleteBlogPost,
  updateBlogPost,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const status = sp.status || "all";
  const edit = sp.edit;
  const create = sp.create;

  const where: Prisma.BlogPostWhereInput = {
    AND: [
      status === "published"
        ? { publishedAt: { not: null } }
        : status === "draft"
          ? { publishedAt: null }
          : {},
      q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.BlogPostOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { title: "asc" }
        : { createdAt: "desc" };

  const [total, posts, editing] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      include: { author: true },
      orderBy,
      skip,
      take: pageSize,
    }),
    edit ? prisma.blogPost.findUnique({ where: { id: edit } }) : Promise.resolve(null),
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
        title="Blog"
        description={`${total} article${total === 1 ? "" : "s"}`}
        action={
          <AdminButton href="/admin/blog?create=1" icon={Plus}>
            Add article
          </AdminButton>
        }
      />

      <AdminSideModal
        open={Boolean(create || editing)}
        title={editing ? "Edit article" : "Add article"}
        description="Write and publish blog content."
        closeHref="/admin/blog"
        wide
      >
        <form
          action={editing ? updateBlogPost : createBlogPost}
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
              <Field label="Slug">
                <input
                  name="slug"
                  defaultValue={editing?.slug}
                  className="input-field"
                  placeholder="auto-from-title"
                />
              </Field>
              <Field label="Publish">
                <select
                  name="publish"
                  className="input-field"
                  defaultValue={editing?.publishedAt ? "true" : "false"}
                >
                  <option value="true">Published</option>
                  <option value="false">Draft</option>
                </select>
              </Field>
              <Field label="Excerpt" className="sm:col-span-2">
                <textarea
                  name="excerpt"
                  required
                  rows={2}
                  defaultValue={editing?.excerpt}
                  className="input-field"
                />
              </Field>
              <Field label="Content" className="sm:col-span-2">
                <textarea
                  name="content"
                  required
                  rows={8}
                  defaultValue={editing?.content}
                  className="input-field"
                />
              </Field>
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/blog" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editing ? "Save article" : "Create article"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/blog"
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
                { value: "all", label: "All" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ],
            },
          ]}
        />

        {posts.length === 0 ? (
          <AdminEmpty label="No articles match your filters." />
        ) : (
          <div className="divide-y divide-line">
            {posts.map((post) => (
              <article key={post.id} className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-navy">{post.title}</h2>
                      <span
                        className={
                          post.publishedAt
                            ? "admin-badge admin-badge-success"
                            : "admin-badge admin-badge-warn"
                        }
                      >
                        {post.publishedAt ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-ink-soft">{post.excerpt}</p>
                    <p className="mt-3 text-xs text-muted">
                      {post.publishedAt
                        ? post.publishedAt.toLocaleDateString("en-GB")
                        : "Unpublished"}{" "}
                      ·{" "}
                      {post.author
                        ? `${post.author.firstName} ${post.author.lastName}`
                        : "—"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <AdminIconAction
                      href={`/blog/${post.slug}`}
                      icon={ExternalLink}
                      label="View"
                    />
                    <AdminIconAction
                      href={`/admin/blog?edit=${post.id}`}
                      icon={Pencil}
                      label="Edit"
                    />
                    <form action={deleteBlogPost}>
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
          basePath="/admin/blog"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
