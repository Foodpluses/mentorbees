import { Pencil, Plus, Trash2 } from "lucide-react";
import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";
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
import { InviteUserButton } from "@/components/admin/InviteUserModal";
import { createUser, deleteUser, updateUser } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

function roleBadge(role: string) {
  if (role === "ADMIN") return "admin-badge admin-badge-admin";
  if (role === "MENTOR") return "admin-badge admin-badge-mentor";
  return "admin-badge admin-badge-mentee";
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const role = sp.role || "all";
  const edit = sp.edit;
  const create = sp.create;

  const where: Prisma.UserWhereInput = {
    AND: [
      role !== "all" ? { role: role as Role } : {},
      q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { townCity: { contains: q, mode: "insensitive" } },
              { country: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.UserOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { firstName: "asc" }
        : { createdAt: "desc" };

  const [total, users, editingUser] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy,
      skip,
      take: pageSize,
      include: {
        subscriptions: {
          include: { plan: true },
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    edit
      ? prisma.user.findUnique({ where: { id: edit } })
      : Promise.resolve(null),
  ]);

  const queryState = {
    q: q || undefined,
    role: role !== "all" ? role : undefined,
    sort: sort !== "newest" ? sort : undefined,
    pageSize: String(pageSize),
  };

  const panelOpen = Boolean(create || editingUser);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Users"
        description={`${total} account${total === 1 ? "" : "s"}`}
        action={<InviteUserButton label="Invite user" />}
      />

      <AdminSideModal
        open={panelOpen}
        title={editingUser ? "Edit user" : "Add user"}
        description={
          editingUser
            ? "Update account details and role."
            : "Create a mentee, mentor, or admin account."
        }
        closeHref="/admin/users"
      >
        <form
          action={editingUser ? updateUser : createUser}
          className="flex h-full min-h-0 flex-col"
        >
          {editingUser && <input type="hidden" name="id" value={editingUser.id} />}
          <AdminModalBody>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field label="First name">
                <input
                  name="firstName"
                  required
                  defaultValue={editingUser?.firstName}
                  className="input-field"
                />
              </Field>
              <Field label="Last name">
                <input
                  name="lastName"
                  required
                  defaultValue={editingUser?.lastName}
                  className="input-field"
                />
              </Field>
              <Field label="Email" className="sm:col-span-2">
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={editingUser?.email}
                  className="input-field"
                />
              </Field>
              <Field label="Mobile">
                <input
                  name="mobile"
                  defaultValue={editingUser?.mobile || ""}
                  className="input-field"
                />
              </Field>
              <Field label="Role">
                <select
                  name="role"
                  defaultValue={editingUser?.role || "MENTEE"}
                  className="input-field"
                >
                  <option value="MENTEE">Mentee</option>
                  <option value="MENTOR">Mentor</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </Field>
              <Field label="Town / City">
                <input
                  name="townCity"
                  defaultValue={editingUser?.townCity || ""}
                  className="input-field"
                />
              </Field>
              <Field label="Country">
                <input
                  name="country"
                  defaultValue={editingUser?.country || ""}
                  className="input-field"
                />
              </Field>
              {!editingUser && (
                <Field label="Temp password" className="sm:col-span-2">
                  <input
                    name="password"
                    defaultValue="Password123!"
                    className="input-field"
                  />
                </Field>
              )}
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/users" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editingUser ? "Save changes" : "Create user"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/users"
          q={q}
          pageSize={pageSize}
          sort={sort}
          filters={[
            {
              name: "role",
              label: "Role",
              value: role,
              options: [
                { value: "all", label: "All roles" },
                { value: "MENTEE", label: "Mentee" },
                { value: "MENTOR", label: "Mentor" },
                { value: "ADMIN", label: "Admin" },
              ],
            },
          ]}
        />
        <div className="overflow-x-auto overscroll-x-contain">
          {users.length === 0 ? (
            <AdminEmpty label="No users match your filters." />
          ) : (
            <table className="admin-table admin-table-sticky min-w-[820px]">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role &amp; Plan</th>
                  <th>Location</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="group">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f0ec] text-[11.5px] font-semibold text-navy">
                          {initials(user.firstName, user.lastName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="truncate text-[12px] text-muted">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={roleBadge(user.role)}>{user.role}</span>
                        {user.subscriptions[0]?.plan.name ? (
                          <span className="admin-badge admin-badge-neutral">
                            {user.subscriptions[0].plan.name}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="text-[13px] text-ink-soft">
                      {[user.townCity, user.country].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="text-[12.5px] text-muted tabular-nums">
                      {user.createdAt.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <AdminIconAction
                          href={`/admin/users?edit=${user.id}`}
                          icon={Pencil}
                          label="Edit"
                        />
                        <form action={deleteUser}>
                          <input type="hidden" name="id" value={user.id} />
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
          basePath="/admin/users"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
