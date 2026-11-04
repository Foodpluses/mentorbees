import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/ui/Logo";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorHomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "MENTOR" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const profile = await prisma.mentorProfile.findUnique({
    where: { userId: session.user.id },
    include: { skills: true },
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-line bg-white px-5 py-4 md:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Logo compact href="/" />
          <Link href="/api/auth/signout" className="text-sm font-semibold text-navy">
            Sign out
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <h1 className="font-display text-3xl text-navy">
          Mentor desk · {session.user.firstName}
        </h1>
        <p className="mt-2 text-ink-soft">
          Manage your public profile and upcoming mentoring work.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="card-quiet rounded-2xl p-6">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">Status</p>
            <p className="mt-2 text-xl font-semibold text-navy">
              {profile?.isApproved ? "Published" : "Pending approval"}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              {profile?.designation || "Mentor"} ·{" "}
              {profile
                ? `${formatMoney(Number(profile.hourlyRate), profile.rateCurrency)}/hr`
                : "—"}
            </p>
          </div>
          <div className="card-quiet rounded-2xl p-6">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">Skills</p>
            <p className="mt-2 text-sm text-ink-soft">
              {profile?.skills.map((s) => s.name).join(", ") || "Add skills to your profile"}
            </p>
            {profile && (
              <Link
                href={`/mentors/${profile.id}`}
                className="btn-secondary mt-5 inline-flex text-sm"
              >
                View public profile
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
