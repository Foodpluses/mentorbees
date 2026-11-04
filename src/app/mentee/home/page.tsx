import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";

export default async function MenteeHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "MENTEE" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const subscription = await prisma.subscription.findFirst({
    where: { userId: session.user.id },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line bg-white px-5 py-4 md:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Logo compact href="/" />
          <div className="flex items-center gap-4 text-sm">
            <Link href="/mentors" className="font-medium text-ink-soft">
              Mentors
            </Link>
            <Link href="/pricing" className="font-medium text-ink-soft">
              Pricing
            </Link>
            <form action="/api/auth/signout" method="post">
              <Link href="/api/auth/signout" className="font-semibold text-navy">
                Sign out
              </Link>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <h1 className="font-display text-3xl text-navy">
          Welcome, {session.user.firstName}
        </h1>
        <p className="mt-2 text-ink-soft">
          Your mentee workspace for sessions, mentors, and applications.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="card-quiet rounded-2xl p-5">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">Plan</p>
            <p className="mt-2 text-xl font-semibold text-navy">
              {subscription?.plan.name || "No plan"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {subscription?.status || "—"}
            </p>
          </div>
          <Link
            href="/mentors"
            className="card-quiet rounded-2xl p-5 transition hover:border-navy/20"
          >
            <p className="text-xs uppercase tracking-[0.14em] text-muted">
              Find help
            </p>
            <p className="mt-2 text-xl font-semibold text-navy">Browse mentors</p>
          </Link>
          <Link
            href="/posts"
            className="card-quiet rounded-2xl p-5 transition hover:border-navy/20"
          >
            <p className="text-xs uppercase tracking-[0.14em] text-muted">
              Community
            </p>
            <p className="mt-2 text-xl font-semibold text-navy">View posts</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
