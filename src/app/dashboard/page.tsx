import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  defaultActivePortal,
  ensureMenteeProfileForMentor,
  getUserPortalFlags,
} from "@/lib/portal";

export default async function DashboardRedirectPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  if (session.user.role === "ADMIN") redirect("/admin");

  if (session.user.role === "MENTOR") {
    await ensureMenteeProfileForMentor(session.user.id);
  }

  const flags = await getUserPortalFlags(session.user.id);
  const portal =
    session.user.activePortal || defaultActivePortal(flags);

  // Unapproved mentors still go to /mentor — layout shows the awaiting page.
  if (portal === "mentor" && flags.hasMentor) redirect("/mentor");
  if (flags.hasMentee) redirect("/mentee");
  if (flags.hasMentor) redirect("/mentor");
  redirect("/mentee");
}
