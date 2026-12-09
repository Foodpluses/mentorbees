import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MenteeShell } from "@/components/mentee/MenteeShell";
import {
  ensureMenteeProfileForMentor,
  getUserPortalFlags,
} from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function MenteeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?next=/mentee");

  const flagsBefore = await getUserPortalFlags(session.user.id);
  if (flagsBefore.hasMentor) {
    await ensureMenteeProfileForMentor(session.user.id);
  }

  const flags = await getUserPortalFlags(session.user.id);
  if (!flags.hasMentee && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [user, subscription] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { currency: true },
    }),
    prisma.subscription.findFirst({
      where: { userId: session.user.id },
      include: { plan: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <MenteeShell
      userName={`${session.user.firstName} ${session.user.lastName}`}
      userEmail={session.user.email}
      planName={subscription?.plan.name}
      currency={user?.currency || "GBP"}
      canSwitchToMentor={flags.hasMentor}
    >
      {children}
    </MenteeShell>
  );
}
