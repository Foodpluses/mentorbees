import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?next=/admin");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  return (
    <AdminShell
      userName={`${session.user.firstName} ${session.user.lastName}`}
      userEmail={session.user.email}
    >
      {children}
    </AdminShell>
  );
}
