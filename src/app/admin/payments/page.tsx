import Link from "next/link";
import { AdminCard, AdminSectionHeader } from "@/components/admin/AdminForm";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const payments = await prisma.payment.findMany({
    include: {
      user: { select: { email: true, firstName: true, lastName: true } },
      plan: { select: { name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Payments"
        description="Recent checkout events from Stripe and Paystack."
        action={
          <Link
            href="/admin/settings/payments"
            className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
          >
            Gateway settings
          </Link>
        }
      />
      <AdminCard>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-[13px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[11px] uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">When</th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Provider</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-soft">
                    No payments yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="border-b border-line/70">
                    <td className="px-4 py-3 text-ink-soft">
                      {p.createdAt.toLocaleString("en-GB")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-navy">
                        {p.user.firstName} {p.user.lastName}
                      </div>
                      <div className="text-[12px] text-muted">{p.user.email}</div>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{p.plan?.name || "—"}</td>
                    <td className="px-4 py-3 font-medium text-navy">
                      {(p.amountCents / 100).toFixed(2)} {p.currency}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {p.provider} · {p.mode}
                    </td>
                    <td className="px-4 py-3">{p.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
