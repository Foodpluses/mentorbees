import Link from "next/link";
import { notFound } from "next/navigation";
import { startConversationWithMentor } from "@/app/interactions/actions";
import { BookMentorForm } from "@/components/mentee/BookMentorForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const mentor = await prisma.mentorProfile.findUnique({
    where: { id },
    include: {
      user: true,
      skills: true,
      technologies: true,
      industries: true,
      certifications: true,
      weeklySlots: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] },
    },
  });

  if (!mentor || !mentor.isApproved) notFound();

  const reviews = await prisma.review.findMany({
    where: { mentorId: mentor.userId },
    select: { rating: true },
  });
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  const loggedIn = Boolean(session?.user);
  const canBook =
    loggedIn &&
    (session?.user.role === "MENTEE" ||
      session?.user.role === "MENTOR" ||
      session?.user.role === "ADMIN") &&
    session?.user.id !== mentor.userId;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 md:px-8">
      <Link href="/mentors" className="text-sm font-medium text-ink-soft">
        ← Back to mentors
      </Link>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-[2rem] border border-line bg-white p-8 shadow-[var(--shadow)]">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy text-lg font-semibold text-cream">
              {initials(mentor.user.firstName, mentor.user.lastName)}
            </div>
            <div>
              <h1 className="font-display text-3xl text-navy">
                {mentor.user.firstName} {mentor.user.lastName.charAt(0)}.
              </h1>
              <p className="mt-1 text-ink-soft">{mentor.designation}</p>
              <p className="mt-2 text-sm text-muted">
                {mentor.user.townCity}, {mentor.user.country} ·{" "}
                {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr ·{" "}
                {mentor.yearsExperience} years experience
                {avgRating
                  ? ` · ${avgRating.toFixed(1)}★ (${reviews.length})`
                  : ""}
              </p>
            </div>
          </div>
          <p className="mt-8 leading-relaxed text-ink-soft">{mentor.bio}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-honey-deep">
                Skills
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {mentor.skills.map((s) => s.name).join(", ") || "—"}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-honey-deep">
                Technologies
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {mentor.technologies.map((t) => t.name).join(", ") || "—"}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-honey-deep">
                Industries
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {mentor.industries.map((i) => i.name).join(", ") || "—"}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-honey-deep">
                Certifications
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {mentor.certifications.map((c) => c.name).join(", ") || "—"}
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm text-ink-soft">
            Availability note:{" "}
            {mentor.availability || "See weekly slots when booking"}
          </p>

          {canBook ? (
            <form action={startConversationWithMentor} className="mt-6">
              <input type="hidden" name="mentorUserId" value={mentor.userId} />
              <input
                type="hidden"
                name="message"
                value={`Hi ${mentor.user.firstName}, I’d like to connect about mentoring on Mentorbees.`}
              />
              <button
                type="submit"
                className="inline-flex h-11 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
              >
                Message mentor
              </button>
            </form>
          ) : !loggedIn ? (
            <Link
              href="/register?role=mentee"
              className="btn-primary mt-8 inline-flex"
            >
              Join free to book
            </Link>
          ) : null}
        </article>

        {canBook ? (
          <BookMentorForm
            mentorProfileId={mentor.id}
            mentorName={mentor.user.firstName}
            availability={mentor.weeklySlots.map((a) => ({
              weekday: a.weekday,
              startTime: a.startTime,
              endTime: a.endTime,
            }))}
          />
        ) : (
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-2xl text-navy">Ready to book?</h2>
            <p className="mt-2 text-sm text-ink-soft">
              Create a mentee account to request a session and chat safely inside
              Mentorbees.
            </p>
            <Link
              href={loggedIn ? "/mentee/mentors" : "/register?role=mentee"}
              className="btn-primary mt-5 inline-flex"
            >
              {loggedIn ? "Go to mentee desk" : "Start free trial"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
