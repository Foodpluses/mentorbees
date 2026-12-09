import Link from "next/link";
import {
  Check,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  Award,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { FeatureListEditor } from "@/components/admin/FeatureListEditor";
import {
  AdminButton,
  AdminIconAction,
  AdminSectionHeader,
  Field,
} from "@/components/admin/AdminForm";
import {
  AdminModalActions,
  AdminModalBody,
  AdminSideModal,
} from "@/components/admin/AdminSideModal";
import {
  PricingPlans,
  type PricingPlanCard,
} from "@/components/billing/PricingPlans";
import { EmptyPanel, Panel, StatusPill } from "@/components/ui/Surface";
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

function num(value: { toNumber?: () => number } | number | null | undefined) {
  if (value == null) return 0;
  return typeof value === "number" ? value : Number(value);
}

function currencySymbol(currency: string) {
  if (currency === "USD") return "$";
  if (currency === "EUR") return "€";
  return "£";
}

function applyDiscount(
  price: number,
  active: boolean,
  type: string | null,
  value: number,
) {
  if (!active || !type || value <= 0) return price;
  if (type === "PERCENT") return Math.max(0, price * (1 - value / 100));
  return Math.max(0, price - value);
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
    return null;
  }
  const value = num(plan.discountValue);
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

  const editingPlan = sp.edit ? plans.find((p) => p.id === sp.edit) : null;
  const planModalOpen = sp.create === "1" || Boolean(editingPlan);

  const editingCoupon = sp.couponEdit
    ? coupons.find((c) => c.id === sp.couponEdit)
    : null;
  const couponModalOpen = sp.couponCreate === "1" || Boolean(editingCoupon);

  const previewPlans: PricingPlanCard[] = plans
    .filter((p) => p.isActive)
    .map((p) => {
      const m = num(p.monthlyPrice);
      const b = num(p.biAnnualPrice);
      const dv = num(p.discountValue);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        description: p.description,
        monthlyPrice: m,
        biAnnualPrice: b,
        compareAtMonthly: p.compareAtMonthly != null ? num(p.compareAtMonthly) : null,
        compareAtBiAnnual: p.compareAtBiAnnual != null ? num(p.compareAtBiAnnual) : null,
        effectiveMonthlyPrice: applyDiscount(m, p.discountActive, p.discountType, dv),
        effectiveBiAnnualPrice: applyDiscount(b, p.discountActive, p.discountType, dv),
        currency: p.currency,
        isFree: p.isFree,
        features: p.features,
        sortOrder: p.sortOrder,
        badgeLabel: p.badgeLabel,
        discountLabel: p.discountLabel,
        discountActive: p.discountActive,
      };
    });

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
        title="Plans & Coupons"
        description={`${plans.length} plans (${previewPlans.length} live on pricing) · ${coupons.length} coupons`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton href="/pricing" variant="secondary" icon={ExternalLink}>
              Public page
            </AdminButton>
            <AdminButton
              href="/admin/plans?couponCreate=1"
              variant="secondary"
              icon={Tag}
            >
              Issue coupon
            </AdminButton>
            <AdminButton href="/admin/plans?create=1" icon={Plus}>
              New plan
            </AdminButton>
          </div>
        }
      />

      {notice ? (
        <div className="rounded-2xl border border-[#e4e1db] bg-white px-4 py-3 text-[13px] font-medium text-navy shadow-[0_1px_2px_rgba(12,18,30,0.03)]">
          {notice}
        </div>
      ) : null}

      {/* Visual Plan Cards Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[14px] font-semibold text-navy">
              Configured plans
            </h2>
            <p className="text-[12px] text-muted">
              Click Edit on any card to update pricing, discounts, quotas, or features.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const sym = currencySymbol(plan.currency);
            const mPrice = num(plan.monthlyPrice);
            const bPrice = num(plan.biAnnualPrice);
            const effMonthly = applyDiscount(
              mPrice,
              plan.discountActive,
              plan.discountType,
              num(plan.discountValue),
            );
            const disc = discountSummary(plan);

            return (
              <div key={plan.id} className="mb-tray flex flex-col">
                <div className="flex items-center justify-between gap-2 px-3 pt-1.5 pb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted tabular-nums">
                    #{plan.sortOrder} · {plan.slug}
                  </span>
                  <StatusPill tone={plan.isActive ? "success" : "neutral"}>
                    {plan.isActive ? "Live" : "Inactive"}
                  </StatusPill>
                </div>

                <article className="mb-card flex flex-1 flex-col overflow-hidden">
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: plan.accentColor || "#141c2c" }}
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-[1.5rem] leading-tight text-navy">
                        {plan.name}
                      </h3>
                      {plan.badgeLabel ? (
                        <span className="shrink-0 rounded-full bg-[#fbf5e4] px-2 py-0.5 text-[10.5px] font-semibold text-honey-deep">
                          {plan.badgeLabel}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">
                      {plan.description}
                    </p>

                    <div className="mt-4 rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-[1.85rem] leading-none text-navy tabular-nums">
                          {plan.isFree ? "Free" : `${sym}${effMonthly.toFixed(2)}`}
                        </span>
                        {!plan.isFree ? (
                          <span className="text-[11.5px] text-muted">/mo</span>
                        ) : null}
                        {!plan.isFree && effMonthly < mPrice ? (
                          <span className="ml-1 text-[12px] text-muted line-through tabular-nums">
                            {sym}
                            {mPrice.toFixed(2)}
                          </span>
                        ) : null}
                      </div>
                      {!plan.isFree ? (
                        <p className="mt-1 text-[11.5px] text-muted tabular-nums">
                          6-month: {sym}
                          {bPrice.toFixed(2)}/mo
                        </p>
                      ) : (
                        <p className="mt-1 text-[11.5px] text-muted">
                          Free starter / trial tier
                        </p>
                      )}
                      {disc ? (
                        <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#fbf5e4] px-2 py-0.5 text-[10.5px] font-semibold text-honey-deep">
                          <Award size={10} />
                          {disc}
                        </p>
                      ) : null}
                    </div>

                    {/* Compact quotas */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px]">
                      <div className="rounded-lg bg-[#faf9f7] px-2.5 py-1.5 text-ink-soft tabular-nums">
                        <span className="font-semibold text-navy">
                          {plan.interviewSessions}
                        </span>{" "}
                        interviews
                      </div>
                      <div className="rounded-lg bg-[#faf9f7] px-2.5 py-1.5 text-ink-soft tabular-nums">
                        <span className="font-semibold text-navy">
                          {plan.projectSessions}
                        </span>{" "}
                        projects
                      </div>
                      <div className="rounded-lg bg-[#faf9f7] px-2.5 py-1.5 text-ink-soft tabular-nums">
                        <span className="font-semibold text-navy">
                          {plan.assessmentSessions}
                        </span>{" "}
                        assessments
                      </div>
                      <div className="rounded-lg bg-[#faf9f7] px-2.5 py-1.5 text-ink-soft tabular-nums">
                        <span className="font-semibold text-navy">
                          {plan.jobAppsPerWeek}
                        </span>{" "}
                        apps/wk
                      </div>
                    </div>

                    {/* Feature list preview */}
                    <ul className="mt-3.5 flex-1 space-y-1.5 border-t border-[#ece9e3] pt-3">
                      {plan.features.slice(0, 4).map((f) => {
                        const struck = f.startsWith("~~");
                        const label = struck ? f.replace(/^~~/, "").trim() : f;
                        return (
                          <li
                            key={f}
                            className={`flex items-start gap-1.5 text-[12px] ${
                              struck ? "text-muted line-through" : "text-ink-soft"
                            }`}
                          >
                            {struck ? (
                              <X
                                size={12.5}
                                className="mt-0.5 shrink-0 text-muted"
                              />
                            ) : (
                              <Check
                                size={12.5}
                                className="mt-0.5 shrink-0 text-success"
                              />
                            )}
                            <span className="line-clamp-1">{label}</span>
                          </li>
                        );
                      })}
                      {plan.features.length > 4 ? (
                        <li className="text-[11px] font-medium text-muted">
                          +{plan.features.length - 4} more features
                        </li>
                      ) : null}
                    </ul>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#ece9e3] pt-3">
                      <AdminIconAction
                        href={`/admin/plans?edit=${plan.id}`}
                        icon={Pencil}
                        label="Edit plan"
                      />
                      <form action={deletePlan}>
                        <input type="hidden" name="id" value={plan.id} />
                        <AdminIconAction
                          type="submit"
                          icon={Trash2}
                          label="Archive"
                          variant="danger"
                        />
                      </form>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live User-Facing Preview */}
      <Panel
        title="Live user preview"
        caption="Exact rendering of active plans as seen on /pricing and /mentee/pricing."
        badge={
          <StatusPill tone="navy">
            <Eye size={10} />
            Interactive
          </StatusPill>
        }
        action={
          <Link
            href="/pricing"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-full border border-[#e4e1db] bg-white px-3 py-1 text-[11.5px] font-semibold text-navy hover:bg-[#f6f4f0]"
          >
            Open /pricing
            <ExternalLink size={11.5} />
          </Link>
        }
      >
        <div className="border-b border-[#ece9e3] bg-[#faf9f7] px-4 py-2 text-[11.5px] text-muted">
          Toggle Monthly / 6-month below to verify live prices, strikethroughs, and discount badges.
        </div>
        <div className="bg-[#faf9f7]/50 p-4 sm:p-6">
          {previewPlans.length === 0 ? (
            <EmptyPanel
              icon={Award}
              title="No active plans to preview"
              description="Enable 'Active on pricing' on at least one plan to see the live user view."
            />
          ) : (
            <PricingPlans plans={previewPlans} loggedIn={false} paymentsReady />
          )}
        </div>
      </Panel>

      {/* Coupons Table (Early Access format) */}
      <Panel
        title="Discount coupons"
        caption="Promo codes mentees can apply at checkout."
        badge={<StatusPill tone="neutral">{coupons.length}</StatusPill>}
        action={
          <AdminButton
            href="/admin/plans?couponCreate=1"
            variant="secondary"
            icon={Plus}
          >
            Issue coupon
          </AdminButton>
        }
      >
        {coupons.length === 0 ? (
          <EmptyPanel
            icon={Tag}
            title="No coupons issued yet"
            description="Create a percentage or fixed-amount promo code for launches or campaigns."
            action={
              <AdminButton href="/admin/plans?couponCreate=1" icon={Plus}>
                Issue first coupon
              </AdminButton>
            }
          />
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="admin-table admin-table-sticky min-w-[760px]">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Scope</th>
                  <th>Usage &amp; Expiry</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="group">
                    <td>
                      <p className="font-mono text-[13px] font-bold tracking-wide text-navy">
                        {coupon.code}
                      </p>
                      {coupon.description ? (
                        <p className="truncate text-[12px] text-muted">
                          {coupon.description}
                        </p>
                      ) : null}
                    </td>
                    <td className="font-semibold text-navy tabular-nums">
                      {coupon.discountType === "PERCENT"
                        ? `${money(coupon.discountValue)}% off`
                        : `${money(coupon.discountValue)} off`}
                    </td>
                    <td className="text-[13px] text-ink-soft">
                      {coupon.plan?.name || "All plans"}
                    </td>
                    <td className="text-[12.5px] text-ink-soft tabular-nums">
                      <p>
                        {coupon.redemptionCount}
                        {coupon.maxRedemptions
                          ? ` / ${coupon.maxRedemptions}`
                          : " uses"}
                      </p>
                      <p className="text-[11.5px] text-muted">
                        {coupon.expiresAt
                          ? `Expires ${coupon.expiresAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
                          : "No expiry"}
                      </p>
                    </td>
                    <td>
                      <StatusPill tone={coupon.isActive ? "success" : "neutral"}>
                        {coupon.isActive ? "Active" : "Paused"}
                      </StatusPill>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <AdminIconAction
                          href={`/admin/plans?couponEdit=${coupon.id}`}
                          icon={Pencil}
                          label="Edit"
                        />
                        <form action={deleteCoupon}>
                          <input type="hidden" name="id" value={coupon.id} />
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
          </div>
        )}
      </Panel>

      {/* Plan Create / Edit Slide-Over Drawer */}
      <AdminSideModal
        open={planModalOpen}
        title={editingPlan ? `Edit ${editingPlan.name}` : "Create new plan"}
        description="Update pricing, built-in discounts, session quotas, and feature breakdown."
        closeHref="/admin/plans"
        wide
      >
        <form
          action={editingPlan ? updatePlan : createPlan}
          className="flex h-full min-h-0 flex-col"
        >
          {editingPlan ? (
            <input type="hidden" name="id" value={editingPlan.id} />
          ) : null}
          <AdminModalBody>
            <div className="grid gap-3 sm:grid-cols-3">
              <PlanFields
                defaults={
                  editingPlan
                    ? {
                        name: editingPlan.name,
                        slug: editingPlan.slug,
                        description: editingPlan.description,
                        monthlyPrice: money(editingPlan.monthlyPrice),
                        biAnnualPrice: money(editingPlan.biAnnualPrice),
                        compareAtMonthly: money(editingPlan.compareAtMonthly),
                        compareAtBiAnnual: money(editingPlan.compareAtBiAnnual),
                        currency: editingPlan.currency,
                        sortOrder: String(editingPlan.sortOrder),
                        isFree: editingPlan.isFree,
                        isActive: editingPlan.isActive,
                        features: editingPlan.features.join("\n"),
                        interviewSessions: String(editingPlan.interviewSessions),
                        projectSessions: String(editingPlan.projectSessions),
                        assessmentSessions: String(
                          editingPlan.assessmentSessions,
                        ),
                        jobAppsPerWeek: String(editingPlan.jobAppsPerWeek),
                        accentColor: editingPlan.accentColor,
                        badgeLabel: editingPlan.badgeLabel || "",
                        discountActive: editingPlan.discountActive,
                        discountType: editingPlan.discountType || "PERCENT",
                        discountValue: money(editingPlan.discountValue),
                        discountLabel: editingPlan.discountLabel || "",
                      }
                    : undefined
                }
              />
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/plans" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editingPlan ? "Save plan" : "Create plan"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>

      {/* Coupon Create / Edit Slide-Over Drawer */}
      <AdminSideModal
        open={couponModalOpen}
        title={
          editingCoupon ? `Edit coupon ${editingCoupon.code}` : "Issue coupon"
        }
        description="Configure code, discount value, plan scope, and expiry."
        closeHref="/admin/plans"
      >
        <form
          action={editingCoupon ? updateCoupon : createCoupon}
          className="flex h-full min-h-0 flex-col"
        >
          {editingCoupon ? (
            <input type="hidden" name="id" value={editingCoupon.id} />
          ) : null}
          <AdminModalBody>
            <div className="grid gap-3 sm:grid-cols-2">
              {!editingCoupon ? (
                <Field label="Code" className="sm:col-span-2">
                  <input
                    name="code"
                    required
                    placeholder="LAUNCH20"
                    className="input-field uppercase"
                  />
                </Field>
              ) : null}
              <Field label="Discount type">
                <select
                  name="discountType"
                  className="input-field"
                  defaultValue={editingCoupon?.discountType || "PERCENT"}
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
                  required
                  defaultValue={
                    editingCoupon ? money(editingCoupon.discountValue) : ""
                  }
                  placeholder="20"
                  className="input-field"
                />
              </Field>
              <Field label="Applies to plan" className="sm:col-span-2">
                <select
                  name="planId"
                  className="input-field"
                  defaultValue={editingCoupon?.planId || ""}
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
                  defaultValue={editingCoupon?.maxRedemptions ?? ""}
                  placeholder="Unlimited"
                  className="input-field"
                />
              </Field>
              <Field label="Expires">
                <input
                  name="expiresAt"
                  type="date"
                  defaultValue={dateInput(editingCoupon?.expiresAt)}
                  className="input-field"
                />
              </Field>
              {editingCoupon ? (
                <label className="flex items-center gap-2 text-[13px] font-medium text-navy sm:col-span-2">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={editingCoupon.isActive}
                  />
                  Coupon is active
                </label>
              ) : null}
              <Field label="Description" className="sm:col-span-2">
                <input
                  name="description"
                  defaultValue={editingCoupon?.description || ""}
                  placeholder="Internal note or campaign name"
                  className="input-field"
                />
              </Field>
            </div>
          </AdminModalBody>
          <AdminModalActions>
            <AdminButton href="/admin/plans" variant="secondary">
              Cancel
            </AdminButton>
            <AdminButton type="submit">
              {editingCoupon ? "Save coupon" : "Issue coupon"}
            </AdminButton>
          </AdminModalActions>
        </form>
      </AdminSideModal>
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
        <input name="name" required defaultValue={d.name} className="input-field" />
      </Field>
      <Field label="Slug">
        <input
          name="slug"
          defaultValue={d.slug}
          placeholder="auto from name"
          className="input-field"
        />
      </Field>
      <Field label="Sort order">
        <input
          name="sortOrder"
          type="number"
          defaultValue={d.sortOrder ?? "0"}
          className="input-field"
        />
      </Field>
      <Field label="Monthly price">
        <input
          name="monthlyPrice"
          type="number"
          step="0.01"
          defaultValue={d.monthlyPrice ?? "0"}
          className="input-field"
        />
      </Field>
      <Field label="Bi-annual price">
        <input
          name="biAnnualPrice"
          type="number"
          step="0.01"
          defaultValue={d.biAnnualPrice ?? "0"}
          className="input-field"
        />
      </Field>
      <Field label="Currency">
        <input
          name="currency"
          defaultValue={d.currency ?? "GBP"}
          className="input-field"
        />
      </Field>
      <Field label="Compare-at monthly">
        <input
          name="compareAtMonthly"
          type="number"
          step="0.01"
          defaultValue={d.compareAtMonthly}
          placeholder="Optional"
          className="input-field"
        />
      </Field>
      <Field label="Compare-at bi-annual">
        <input
          name="compareAtBiAnnual"
          type="number"
          step="0.01"
          defaultValue={d.compareAtBiAnnual}
          placeholder="Optional"
          className="input-field"
        />
      </Field>
      <Field label="Badge label">
        <input
          name="badgeLabel"
          defaultValue={d.badgeLabel}
          placeholder="Popular"
          className="input-field"
        />
      </Field>
      <Field label="Accent color">
        <input
          name="accentColor"
          type="color"
          defaultValue={d.accentColor || "#1B2A41"}
          className="input-field h-9 p-1"
        />
      </Field>
      <Field label="Interview sessions">
        <input
          name="interviewSessions"
          type="number"
          defaultValue={d.interviewSessions ?? "1"}
          className="input-field"
        />
      </Field>
      <Field label="Project sessions">
        <input
          name="projectSessions"
          type="number"
          defaultValue={d.projectSessions ?? "1"}
          className="input-field"
        />
      </Field>
      <Field label="Assessment sessions">
        <input
          name="assessmentSessions"
          type="number"
          defaultValue={d.assessmentSessions ?? "1"}
          className="input-field"
        />
      </Field>
      <Field label="Job apps / week">
        <input
          name="jobAppsPerWeek"
          type="number"
          defaultValue={d.jobAppsPerWeek ?? "90"}
          className="input-field"
        />
      </Field>
      <div className="flex flex-col justify-end gap-1.5 pb-1">
        <label className="flex items-center gap-2 text-[12.5px] font-medium text-navy">
          <input type="checkbox" name="isFree" defaultChecked={d.isFree} />
          Free plan
        </label>
        <label className="flex items-center gap-2 text-[12.5px] font-medium text-navy">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={creating ? true : d.isActive}
          />
          Active on pricing
        </label>
      </div>
      <Field label="Description" className="sm:col-span-3">
        <textarea
          name="description"
          rows={2}
          defaultValue={d.description}
          className="input-field"
        />
      </Field>
      <Field label="Feature breakdown" className="sm:col-span-3">
        <FeatureListEditor name="features" defaultValue={d.features} />
      </Field>

      <div className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-3 sm:col-span-3">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          Built-in plan discount
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-[12.5px] font-medium text-navy sm:col-span-2">
            <input
              type="checkbox"
              name="discountActive"
              defaultChecked={d.discountActive}
            />
            Enable plan discount
          </label>
          <Field label="Type">
            <select
              name="discountType"
              className="input-field"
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
              className="input-field"
            />
          </Field>
          <Field label="Label" className="sm:col-span-2">
            <input
              name="discountLabel"
              defaultValue={d.discountLabel}
              placeholder="Launch offer"
              className="input-field"
            />
          </Field>
        </div>
      </div>
    </>
  );
}
