import { CheckCheck, Trash2 } from "lucide-react";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseListParams } from "@/lib/admin-query";
import {
  AdminCard,
  AdminIconAction,
  AdminSectionHeader,
} from "@/components/admin/AdminForm";
import {
  AdminEmpty,
  AdminFilters,
  AdminPagination,
} from "@/components/admin/AdminTableControls";
import { deleteMessage, markMessageRead } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const status = sp.status || "all";

  const where: Prisma.ContactMessageWhereInput = {
    AND: [
      status === "unread"
        ? { isRead: false }
        : status === "read"
          ? { isRead: true }
          : {},
      q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { message: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.ContactMessageOrderByWithRelationInput =
    sort === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };

  const [total, unreadCount, messages] = await Promise.all([
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.contactMessage.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
    }),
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
        title="Messages"
        description={`${unreadCount} unread · ${total} shown by filter`}
      />

      <AdminCard>
        <AdminFilters
          action="/admin/messages"
          q={q}
          pageSize={pageSize}
          sort={sort}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
          ]}
          filters={[
            {
              name: "status",
              label: "Status",
              value: status,
              options: [
                { value: "all", label: "All" },
                { value: "unread", label: "Unread" },
                { value: "read", label: "Read" },
              ],
            },
          ]}
        />

        {messages.length === 0 ? (
          <AdminEmpty label="No messages match your filters." />
        ) : (
          <div className="divide-y divide-line">
            {messages.map((msg) => (
              <article key={msg.id} className="p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-navy">{msg.name}</h2>
                      <span
                        className={
                          msg.isRead
                            ? "admin-badge admin-badge-neutral"
                            : "admin-badge admin-badge-warn"
                        }
                      >
                        {msg.isRead ? "Read" : "Unread"}
                      </span>
                    </div>
                    <p className="text-sm text-ink-soft">
                      {msg.email}
                      {msg.phone ? ` · ${msg.phone}` : ""}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                      {msg.message}
                    </p>
                    <p className="mt-2 text-xs text-muted">
                      {msg.createdAt.toLocaleString("en-GB")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {!msg.isRead && (
                      <form action={markMessageRead}>
                        <input type="hidden" name="id" value={msg.id} />
                        <AdminIconAction
                          type="submit"
                          icon={CheckCheck}
                          label="Mark read"
                        />
                      </form>
                    )}
                    <form action={deleteMessage}>
                      <input type="hidden" name="id" value={msg.id} />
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
          basePath="/admin/messages"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
