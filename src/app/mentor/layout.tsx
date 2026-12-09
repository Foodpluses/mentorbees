import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MentorPendingGate } from "@/components/mentor/MentorPendingGate";
import { MentorShell } from "@/components/mentor/MentorShell";
import {
  ensureMenteeProfileForMentor,
  getUserPortalFlags,
} from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?next=/mentor");

  const flags = await getUserPortalFlags(session.user.id);
  if (!flags.hasMentor && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  if (flags.hasMentor) {
    await ensureMenteeProfileForMentor(session.user.id);
  }

  const profile = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
    select: { isApproved: true },
  });

  const refreshed = await getUserPortalFlags(session.user.id);
  const approved =
    session.user.role === "ADMIN" || Boolean(profile?.isApproved);
  const userName = `${session.user.firstName} ${session.user.lastName}`;

  if (!approved) {
    return (
      <MentorPendingGate
        userName={userName}
        userEmail={session.user.email}
        canSwitchToMentee={refreshed.hasMentee}
      />
    );
  }

  return (
    <MentorShell
      userName={userName}
      userEmail={session.user.email}
      approved
      canSwitchToMentee={refreshed.hasMentee}
    >
      {children}
    </MentorShell>
  );
}
