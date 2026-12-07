import Link from "next/link";
import { Check } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Services</h1>
        <p className="mt-1 text-sm text-ink-soft">
          What your {plan?.name || "membership"} unlocks across interviews,
          demos, and applications.
        </p>
      </div>

      <div className="rounded-xl border border-line bg-white p-6">
        <ul className="space-y-3">
          {(plan?.features || []).map((feature) => (
            <li key={feature} className="flex gap-3 text-sm text-ink-soft">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eef2f0] text-success">
                <Check size={12} strokeWidth={2.5} />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/mentee/meetings"
            className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Plan a session
          </Link>
          <Link
            href="/mentee/membership"
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
          >
            Membership details
          </Link>
        </div>
      </div>
    </div>
  );
}
