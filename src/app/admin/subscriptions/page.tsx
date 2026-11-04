import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Prisma, SubscriptionStatus } from "@prisma/client";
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
  createSubscription,
  deleteSubscription,
  updateSubscription,
} from "@/app/admin/actions";

export const dynamic = "force-dynamic";

function statusBadge(status: string) {
  if (status === "ACTIVE") return "admin-badge admin-badge-success";
  if (status === "TRIALING") return "admin-badge admin-badge-warn";
  return "admin-badge admin-badge-neutral";
}

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { q, page, pageSize, sort, skip } = parseListParams(sp);
  const status = sp.status || "all";
  const planId = sp.planId || "all";
  const edit = sp.edit;
  const create = sp.create;

  const where: Prisma.SubscriptionWhereInput = {
    AND: [
      status !== "all" ? { status: status as SubscriptionStatus } : {},
      planId !== "all" ? { planId } : {},
      q
        ? {
            OR: [
              { user: { firstName: { contains: q, mode: "insensitive" } } },
              { user: { lastName: { contains: q, mode: "insensitive" } } },
              { user: { email: { contains: q, mode: "insensitive" } } },
              { plan: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {},
    ],
  };

  const orderBy: Prisma.SubscriptionOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { user: { firstName: "asc" } }
        : { createdAt: "desc" };

  const [total, subscriptions, plans, users, editing] = await Promise.all([
    prisma.subscription.count({ where }),
    prisma.subscription.findMany({
      where,
      include: { user: true, plan: true },
      orderBy,
      skip,
      take: pageSize,
    }),
    prisma.plan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.user.findMany({
      where: { role: { in: ["MENTEE", "MENTOR"] } },
      orderBy: { firstName: "asc" },
    }),
    edit
      ? prisma.subscription.findUnique({
          where: { id: edit },
          include: { user: true, plan: true },
        })
      : Promise.resolve(null),
  ]);

  const defaultEnd = new Date();
  defaultEnd.setMonth(defaultEnd.getMonth() + 1);

  const queryState = {
    q: q || undefined,
    status: status !== "all" ? status : undefined,
    planId: planId !== "all" ? planId : undefined,
    sort: sort !== "newest" ? sort : undefined,
    pageSize: String(pageSize),
  };

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Subscriptions"
        description={`${total} membership${total === 1 ? "" : "s"}`}
        action={
          <AdminButton href="/admin/subscriptions?create=1" icon={Plus}>
            Add subscription
          </AdminButton>
        }
      />

      <AdminSideModal
        open={Boolean(create || editing)}
        title={editing ? "Edit subscription" : "Add subscription"}
        description="Manage plan, status, and billing period."
        closeHref="/admin/subscriptions"
      >
        <form
          action={editing ? updateSubscription : createSubscription}
          className="flex h-full min-h-0 flex-col"
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <AdminModalBody>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {!editing && (
                <Field label="Member" className="sm:col-span-2">
                  <select name="userId" required className="input-field" defaultValue="">
                    <option value="" disabled>
                      Select member
                    </option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} · {user.email}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label="Plan">
                <select
                  name="planId"
                  required
                  className="input-field"
                  defaultValue={editing?.planId || plans[0]?.id}
                >
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select
                  name="status"
                  className="input-field"
                  defaultValue={editing?.status || "TRIALING"}
                >
                  <option value="TRIALING">Trialing</option>
                  <option value="ACTIVE">Active</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="PAST_DUE">Past due</option>
                </select>
              </Field>
              <Field label="Interval">
                <select
                  name="interval"
                  className="input-field"
                  defaultValue={editing?.interval || "MONTHLY"}
                >
                  <option value="MONTHLY">Monthly</option>
                  <option value="BI_ANNUAL">Bi-annual</option>
                </select>
              </Field>
              <Field label="Period end">
                <input
                  type="date"
                  name="currentPeriodEnd"
                  required
                  className="input-field"
                  defaultValue={toDateInput(editing?.currentPeriodEnd || defaultEnd)}
                />
              </Field>
              <Field label="Cancel at period end" className="sm:col-span-2">
                <select
                  name="cancelAtPeriodEnd"
                  className="input-field"
                  defaultValue={String(editing?.cancelAtPeriodEnd || false)}
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              </Field>
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/subscriptions" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editing ? "Save subscription" : "Create subscription"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>

      <AdminCard>
        <AdminFilters
          action="/admin/subscriptions"
          q={q}
          pageSize={pageSize}
          sort={sort}
          sortOptions={[
            { value: "newest", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "name", label: "Member A–Z" },
          ]}
          filters={[
            {
              name: "status",
              label: "Status",
              value: status,
              options: [
                { value: "all", label: "All statuses" },
                { value: "TRIALING", label: "Trialing" },
                { value: "ACTIVE", label: "Active" },
                { value: "CANCELLED", label: "Cancelled" },
                { value: "PAST_DUE", label: "Past due" },
              ],
            },
            {
              name: "planId",
              label: "Plan",
              value: planId,
              options: [
                { value: "all", label: "All plans" },
                ...plans.map((p) => ({ value: p.id, label: p.name })),
              ],
            },
          ]}
        />
        <div className="overflow-x-auto">
          {subscriptions.length === 0 ? (
            <AdminEmpty label="No subscriptions match your filters." />
          ) : (
            <table className="admin-table min-w-[980px]">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Interval</th>
                  <th>Price</th>
                  <th>Period end</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef1f5] text-xs font-semibold text-navy">
                          {initials(sub.user.firstName, sub.user.lastName)}
                        </span>
                        <span className="font-medium text-navy">
                          {sub.user.firstName} {sub.user.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="font-medium text-navy">{sub.plan.name}</td>
                    <td>
                      <span className={statusBadge(sub.status)}>{sub.status}</span>
                    </td>
                    <td className="text-ink-soft">
                      {sub.interval === "BI_ANNUAL" ? "Bi-annual" : "Monthly"}
                    </td>
                    <td className="font-medium text-navy">
                      {sub.plan.isFree
                        ? "Free"
                        : formatMoney(
                            Number(
                              sub.interval === "BI_ANNUAL"
                                ? sub.plan.biAnnualPrice
                                : sub.plan.monthlyPrice,
                            ),
                          )}
                    </td>
                    <td className="text-ink-soft">
                      {sub.currentPeriodEnd.toLocaleDateString("en-GB")}
                    </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <AdminIconAction
                        href={`/admin/subscriptions?edit=${sub.id}`}
                        icon={Pencil}
                        label="Edit"
                      />
                      <form action={deleteSubscription}>
                        <input type="hidden" name="id" value={sub.id} />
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
          basePath="/admin/subscriptions"
          total={total}
          page={page}
          pageSize={pageSize}
          params={queryState}
        />
      </AdminCard>
    </div>
  );
}
