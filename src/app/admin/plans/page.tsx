import { AdminCard, AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import {
  createCoupon,
  createPlan,
  deleteCoupon,
  deletePlan,
  updateCoupon,
  updatePlan,
} from "@/app/admin/plans/actions";

export const dynamic = "force-dynamic";

function money(value: { toNumber?: () => number } | number | null | undefined) {
  if (value == null) return "";
  if (typeof value === "number") return String(value);
  if (typeof value.toNumber === "function") return String(value.toNumber());
  return String(value);
}

function dateInput(value: Date | null | undefined) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

function discountSummary(plan: {
  discountActive: boolean;
  discountType: string | null;
  discountValue: { toNumber?: () => number } | number | null;
  discountLabel: string | null;
}) {
  if (!plan.discountActive || !plan.discountType || plan.discountValue == null) {
    return "No plan discount";
  }
  const value =
    typeof plan.discountValue === "number"
      ? plan.discountValue
      : Number(plan.discountValue);
  const label =
    plan.discountType === "PERCENT" ? `${value}% off` : `${value} off`;
  return plan.discountLabel ? `${plan.discountLabel} · ${label}` : label;
}

export default async function AdminPlansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const [plans, coupons] = await Promise.all([
    prisma.plan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.coupon.findMany({
      include: { plan: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const notice =
    sp.created
      ? "Plan created."
      : sp.saved
        ? "Plan saved."
        : sp.archived
          ? "Plan has subscribers or payments — marked inactive instead of deleted."
          : sp.deleted
            ? "Plan deleted."
            : sp.coupon
              ? "Coupon issued."
              : sp.couponSaved
                ? "Coupon updated."
                : sp.couponDeleted
                  ? "Coupon deleted."
                  : sp.error === "coupon"
                    ? "Coupon needs a code and a positive discount value."
                    : sp.error === "plan"
                      ? "Plan name is required."
                      : null;

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Plans"
        description="Edit every plan field, feature breakdown, built-in discounts, and issue coupons from one place."
      />

      {notice ? (
        <p className="rounded-lg border border-line bg-white px-4 py-3 text-[13px] text-ink-soft">
          {notice}
        </p>
      ) : null}

      <AdminCard title="Create plan">
        <form action={createPlan} className="grid gap-3 p-4 sm:grid-cols-3">
          <PlanFields />
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-md bg-navy px-4 text-[12px] font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Create plan
            </button>
          </div>
        </form>
      </AdminCard>

      <div className="space-y-4">
        {plans.map((plan) => (
          <AdminCard
            key={plan.id}
            title={`${plan.name} (${plan.slug})${plan.isActive ? "" : " · inactive"}`}
          >
            <form action={updatePlan} className="grid gap-3 border-b border-line p-4 sm:grid-cols-3">
              <input type="hidden" name="id" value={plan.id} />
              <PlanFields
                defaults={{
                  name: plan.name,
                  slug: plan.slug,
                  description: plan.description,
                  monthlyPrice: money(plan.monthlyPrice),
                  biAnnualPrice: money(plan.biAnnualPrice),
                  compareAtMonthly: money(plan.compareAtMonthly),
                  compareAtBiAnnual: money(plan.compareAtBiAnnual),
                  currency: plan.currency,
                  sortOrder: String(plan.sortOrder),
                  isFree: plan.isFree,
                  isActive: plan.isActive,
                  features: plan.features.join("\n"),
                  interviewSessions: String(plan.interviewSessions),
                  projectSessions: String(plan.projectSessions),
                  assessmentSessions: String(plan.assessmentSessions),
                  jobAppsPerWeek: String(plan.jobAppsPerWeek),
                  accentColor: plan.accentColor,
                  badgeLabel: plan.badgeLabel || "",
                  discountActive: plan.discountActive,
                  discountType: plan.discountType || "PERCENT",
                  discountValue: money(plan.discountValue),
                  discountLabel: plan.discountLabel || "",
                }}
              />
              <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-md bg-navy px-4 text-[12px] font-semibold text-white"
                  style={{ color: "#ffffff" }}
                >
                  Save {plan.slug}
                </button>
                <p className="text-[12px] text-muted">{discountSummary(plan)}</p>
              </div>
            </form>
            <form action={deletePlan} className="flex items-center justify-between gap-3 px-4 py-3">
              <input type="hidden" name="id" value={plan.id} />
              <p className="text-[12px] text-muted">
                Delete only works when unused. Otherwise the plan is archived (inactive).
              </p>
              <button
                type="submit"
                className="inline-flex h-8 items-center rounded-md border border-danger/20 px-3 text-[12px] font-semibold text-[#9b3b3b] hover:bg-danger/5"
              >
                Delete / archive
              </button>
            </form>
          </AdminCard>
        ))}
      </div>

      <AdminCard title="Issue coupon">
        <form action={createCoupon} className="grid gap-3 p-4 sm:grid-cols-3">
          <Field label="Code">
            <input
              name="code"
              required
              placeholder="LAUNCH20"
              className="admin-input w-full uppercase"
            />
          </Field>
          <Field label="Type">
            <select name="discountType" className="admin-input w-full" defaultValue="PERCENT">
              <option value="PERCENT">Percent off</option>
              <option value="FIXED">Fixed amount off</option>
            </select>
          </Field>
          <Field label="Value">
            <input
              name="discountValue"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="20"
              className="admin-input w-full"
            />
          </Field>
          <Field label="Applies to plan">
            <select name="planId" className="admin-input w-full" defaultValue="">
              <option value="">All plans</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Max redemptions">
            <input
              name="maxRedemptions"
              type="number"
              min="1"
              placeholder="Unlimited"
              className="admin-input w-full"
            />
          </Field>
          <Field label="Expires">
            <input name="expiresAt" type="date" className="admin-input w-full" />
          </Field>
          <Field label="Description" className="sm:col-span-3">
            <input
              name="description"
              placeholder="Internal note or campaign name"
              className="admin-input w-full"
            />
          </Field>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-md bg-navy px-4 text-[12px] font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Issue coupon
            </button>
          </div>
        </form>
      </AdminCard>

      <div className="space-y-3">
        {coupons.length === 0 ? (
          <p className="text-[13px] text-muted">No coupons issued yet.</p>
        ) : (
          coupons.map((coupon) => (
            <AdminCard key={coupon.id} title={`Coupon ${coupon.code}`}>
              <form action={updateCoupon} className="grid gap-3 p-4 sm:grid-cols-3">
                <input type="hidden" name="id" value={coupon.id} />
                <Field label="Type">
                  <select
                    name="discountType"
                    className="admin-input w-full"
                    defaultValue={coupon.discountType}
                  >
                    <option value="PERCENT">Percent off</option>
                    <option value="FIXED">Fixed amount off</option>
                  </select>
                </Field>
                <Field label="Value">
                  <input
                    name="discountValue"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={money(coupon.discountValue)}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Applies to plan">
                  <select
                    name="planId"
                    className="admin-input w-full"
                    defaultValue={coupon.planId || ""}
                  >
                    <option value="">All plans</option>
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Max redemptions">
                  <input
                    name="maxRedemptions"
                    type="number"
                    min="1"
                    defaultValue={coupon.maxRedemptions ?? ""}
                    placeholder="Unlimited"
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Expires">
                  <input
                    name="expiresAt"
                    type="date"
                    defaultValue={dateInput(coupon.expiresAt)}
                    className="admin-input w-full"
                  />
                </Field>
                <label className="flex items-end gap-2 pb-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={coupon.isActive}
                  />
                  Active
                </label>
                <Field label="Description" className="sm:col-span-3">
                  <input
                    name="description"
                    defaultValue={coupon.description || ""}
                    className="admin-input w-full"
                  />
                </Field>
                <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center rounded-md bg-navy px-4 text-[12px] font-semibold text-white"
                    style={{ color: "#ffffff" }}
                  >
                    Save coupon
                  </button>
                  <p className="text-[12px] text-muted">
                    Used {coupon.redemptionCount}
                    {coupon.maxRedemptions != null
                      ? ` / ${coupon.maxRedemptions}`
                      : ""}
                    {coupon.plan ? ` · ${coupon.plan.name}` : " · all plans"}
                  </p>
                </div>
              </form>
              <form action={deleteCoupon} className="border-t border-line px-4 py-3">
                <input type="hidden" name="id" value={coupon.id} />
                <button
                  type="submit"
                  className="inline-flex h-8 items-center rounded-md border border-danger/20 px-3 text-[12px] font-semibold text-[#9b3b3b] hover:bg-danger/5"
                >
                  Delete coupon
                </button>
              </form>
            </AdminCard>
          ))
        )}
      </div>
    </div>
  );
}

function PlanFields({
  defaults,
}: {
  defaults?: {
    name?: string;
    slug?: string;
    description?: string;
    monthlyPrice?: string;
    biAnnualPrice?: string;
    compareAtMonthly?: string;
    compareAtBiAnnual?: string;
    currency?: string;
    sortOrder?: string;
    isFree?: boolean;
    isActive?: boolean;
    features?: string;
    interviewSessions?: string;
    projectSessions?: string;
    assessmentSessions?: string;
    jobAppsPerWeek?: string;
    accentColor?: string;
    badgeLabel?: string;
    discountActive?: boolean;
    discountType?: string;
    discountValue?: string;
    discountLabel?: string;
  };
}) {
  const d = defaults || {};
  const creating = !defaults;

  return (
    <>
      <Field label="Name">
        <input
          name="name"
          required
          defaultValue={d.name}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Slug">
        <input
          name="slug"
          defaultValue={d.slug}
          placeholder="auto from name"
          className="admin-input w-full"
        />
      </Field>
      <Field label="Sort">
        <input
          name="sortOrder"
          type="number"
          defaultValue={d.sortOrder ?? "0"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Monthly price">
        <input
          name="monthlyPrice"
          type="number"
          step="0.01"
          defaultValue={d.monthlyPrice ?? "0"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Bi-annual price">
        <input
          name="biAnnualPrice"
          type="number"
          step="0.01"
          defaultValue={d.biAnnualPrice ?? "0"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Currency">
        <input
          name="currency"
          defaultValue={d.currency ?? "GBP"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Compare-at monthly">
        <input
          name="compareAtMonthly"
          type="number"
          step="0.01"
          defaultValue={d.compareAtMonthly}
          placeholder="Optional strikethrough"
          className="admin-input w-full"
        />
      </Field>
      <Field label="Compare-at bi-annual">
        <input
          name="compareAtBiAnnual"
          type="number"
          step="0.01"
          defaultValue={d.compareAtBiAnnual}
          placeholder="Optional strikethrough"
          className="admin-input w-full"
        />
      </Field>
      <Field label="Badge label">
        <input
          name="badgeLabel"
          defaultValue={d.badgeLabel}
          placeholder="Popular"
          className="admin-input w-full"
        />
      </Field>
      <Field label="Accent color">
        <input
          name="accentColor"
          type="color"
          defaultValue={d.accentColor || "#1B2A41"}
          className="admin-input h-10 w-full p-1"
        />
      </Field>
      <Field label="Interview sessions">
        <input
          name="interviewSessions"
          type="number"
          defaultValue={d.interviewSessions ?? "1"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Project sessions">
        <input
          name="projectSessions"
          type="number"
          defaultValue={d.projectSessions ?? "1"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Assessment sessions">
        <input
          name="assessmentSessions"
          type="number"
          defaultValue={d.assessmentSessions ?? "1"}
          className="admin-input w-full"
        />
      </Field>
      <Field label="Job apps / week">
        <input
          name="jobAppsPerWeek"
          type="number"
          defaultValue={d.jobAppsPerWeek ?? "90"}
          className="admin-input w-full"
        />
      </Field>
      <label className="flex items-end gap-2 pb-2 text-sm text-navy">
        <input type="checkbox" name="isFree" defaultChecked={d.isFree} />
        Free plan
      </label>
      <label className="flex items-end gap-2 pb-2 text-sm text-navy">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={creating ? true : d.isActive}
        />
        Active on pricing
      </label>
      <Field label="Description" className="sm:col-span-3">
        <textarea
          name="description"
          rows={2}
          defaultValue={d.description}
          className="admin-input w-full"
        />
      </Field>
      <Field
        label="Feature breakdown (one line per item)"
        className="sm:col-span-3"
      >
        <textarea
          name="features"
          rows={8}
          defaultValue={d.features}
          placeholder={"1 Interview Q&A session\nLifetime access to company interview questions"}
          className="admin-input w-full font-mono text-[12px]"
        />
      </Field>

      <div className="sm:col-span-3 rounded-lg border border-line bg-[#f7f8fa] p-3">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
          Plan discount
        </p>
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="flex items-end gap-2 pb-2 text-sm text-navy">
            <input
              type="checkbox"
              name="discountActive"
              defaultChecked={d.discountActive}
            />
            Enable discount
          </label>
          <Field label="Type">
            <select
              name="discountType"
              className="admin-input w-full"
              defaultValue={d.discountType || "PERCENT"}
            >
              <option value="PERCENT">Percent</option>
              <option value="FIXED">Fixed amount</option>
            </select>
          </Field>
          <Field label="Value">
            <input
              name="discountValue"
              type="number"
              step="0.01"
              min="0"
              defaultValue={d.discountValue}
              className="admin-input w-full"
            />
          </Field>
          <Field label="Label">
            <input
              name="discountLabel"
              defaultValue={d.discountLabel}
              placeholder="Launch offer"
              className="admin-input w-full"
            />
          </Field>
        </div>
      </div>
    </>
  );
}
