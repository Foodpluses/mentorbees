import { GrowthScene } from "@/components/illustrations/LearningScenes";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorPayoutsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const payouts = await prisma.mentorPayout.findMany({
    where: { mentorId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const paid = payouts
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + p.amountCents, 0);
  const pending = payouts
    .filter((p) => p.status === "PENDING")
    .reduce((s, p) => s + p.amountCents, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Payouts</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Earnings overview. Admin records payouts manually this pass (no Stripe Connect).
          </p>
        </div>
        <GrowthScene className="hidden max-h-[140px] lg:block" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Paid to date
          </p>
          <p className="mt-2 font-display text-3xl text-navy">
            ${(paid / 100).toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Pending
          </p>
          <p className="mt-2 font-display text-3xl text-navy">
            ${(pending / 100).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <table className="min-w-full text-left text-[13px]">
          <thead className="border-b border-line bg-[#fafbfc] text-[11px] uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Period</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Paid at</th>
            </tr>
          </thead>
          <tbody>
            {payouts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-ink-soft">
                  No payouts recorded yet.
                </td>
              </tr>
            ) : (
              payouts.map((p) => (
                <tr key={p.id} className="border-b border-line/70">
                  <td className="px-4 py-3 font-medium text-navy">{p.periodLabel}</td>
                  <td className="px-4 py-3">
                    {(p.amountCents / 100).toFixed(2)} {p.currency}
                  </td>
                  <td className="px-4 py-3">{p.status}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {p.paidAt
                      ? p.paidAt.toLocaleDateString("en-GB")
                      : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
