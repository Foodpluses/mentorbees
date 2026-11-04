import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardRedirectPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  if (session.user.role === "ADMIN") redirect("/admin");
  if (session.user.role === "MENTOR") redirect("/mentor/home");
  redirect("/mentee/home");
}
