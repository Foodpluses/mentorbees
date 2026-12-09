import { CheckCircle2, Clock3, Wallet } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  EmptyPanel,
  MetricTile,
  PageHeader,
  Panel,
  StatusPill,
} from "@/components/ui/Surface";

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
      <PageHeader
        eyebrow="Mentor Workspace · Payouts"
        title="Payouts & Earnings"
        subline="Track disbursed mentor payouts and pending settlements recorded by operations."
      />

      <div
        className="mb-in grid gap-3 sm:grid-cols-3"
        style={{ ["--mb-delay" as string]: "40ms" }}
      >
        <MetricTile
          label="Paid to date"
          value={`$${(paid / 100).toFixed(2)}`}
          icon={CheckCircle2}
          accent="success"
        />
        <MetricTile
          label="Pending settlement"
          value={`$${(pending / 100).toFixed(2)}`}
          icon={Clock3}
          accent="honey"
        />
        <MetricTile
          label="Total payouts"
          value={payouts.length}
          hint="Ledger entries"
          icon={Wallet}
        />
      </div>

      <Panel
        title="Payout ledger"
        caption="All recorded payout periods, amounts, and disbursement dates."
        delay={90}
      >
        {payouts.length === 0 ? (
          <EmptyPanel
            icon={Wallet}
            title="No payouts recorded yet"
            description="Completed mentoring payout cycles will appear in this ledger once processed."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[540px]">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Paid at</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold text-navy">{p.periodLabel}</td>
                    <td className="font-medium text-navy tabular-nums">
                      {(p.amountCents / 100).toFixed(2)} {p.currency}
                    </td>
                    <td>
                      <StatusPill
                        tone={p.status === "PAID" ? "success" : "warn"}
                      >
                        {p.status}
                      </StatusPill>
                    </td>
                    <td className="text-ink-soft tabular-nums">
                      {p.paidAt ? p.paidAt.toLocaleDateString("en-GB") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
