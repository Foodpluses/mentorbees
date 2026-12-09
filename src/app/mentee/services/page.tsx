import Link from "next/link";
import { ArrowUpRight, CalendarCheck2, Check, Layers, Award } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/utils";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

export default async function MenteeServicesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const subscription = await prisma.subscription.findFirst({
    where: { userId: session.user.id },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });

  const plan =
    subscription?.plan ||
    (await prisma.plan.findFirst({ orderBy: { sortOrder: "asc" } }));

  const features = plan?.features || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentee Workspace · Services"
        title="Included Services"
        subline={`Everything your ${plan?.name || "membership"} unlocks across live interviews, project demos, and career support.`}
        actions={
          <>
            <Link href="/mentee/membership" className="btn-secondary">
              Membership details
            </Link>
            <Link
              href="/mentee/meetings"
              className="btn-primary"
              style={{ color: "#ffffff" }}
            >
              <CalendarCheck2 size={14} />
              Plan a session
            </Link>
          </>
        }
      />

      <Tray
        delay={40}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="text-ink-soft">
              Want more live mentor sessions or priority review?
            </span>
            <Link
              href="/mentee/pricing"
              className="inline-flex items-center gap-1 font-semibold text-navy hover:underline"
            >
              Compare plans <ArrowUpRight size={12.5} />
            </Link>
          </div>
        }
      >
        <div className="mb-hero-card px-6 py-6 sm:px-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                <Award size={12} />
                Active entitlements
              </p>
              <h2 className="mt-1.5 font-display text-[1.9rem] leading-tight text-white">
                {plan?.name || "Starter Membership"}
              </h2>
              <p className="mt-1 text-[13px] text-white/70">
                {subscription
                  ? `${subscription.status.replace("_", " ")} · ${
                      plan?.isFree
                        ? "Trial access"
                        : `${formatMoney(Number(plan?.monthlyPrice || 0))}/month`
                    }`
                  : "Previewing starter tier — upgrade anytime for full access."}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <Layers size={16} className="text-honey" />
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.1em] text-white/60">
                  Included items
                </p>
                <p className="font-display text-2xl leading-none text-white tabular-nums">
                  {features.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Tray>

      <Panel
        title="What’s included in your plan"
        caption="Every service below is ready to use directly from your mentee workspace."
        badge={<StatusPill tone="success">Active</StatusPill>}
        delay={90}
      >
        <div className="grid divide-y divide-[#ece9e3] sm:grid-cols-2 sm:divide-y-0">
          {features.map((feature, idx) => (
            <div
              key={feature}
              className="flex items-start gap-3 border-[#ece9e3] p-4 sm:border-b sm:odd:border-r"
            >
              <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ed] text-success">
                <Check size={12} strokeWidth={2.5} />
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-navy">{feature}</p>
                <p className="mt-0.5 text-[11.5px] text-muted tabular-nums">
                  Benefit {String(idx + 1).padStart(2, "0")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
