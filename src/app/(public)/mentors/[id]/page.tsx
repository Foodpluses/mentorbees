import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from "lucide-react";
import { startConversationWithMentor } from "@/app/interactions/actions";
import { BookMentorForm } from "@/components/mentee/BookMentorForm";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { StatusPill, Tray } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { getMenteeEntitlements } from "@/lib/plans/entitlements";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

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

  const [reviews, completedCount, entitlements] = await Promise.all([
    prisma.review.findMany({
      where: { mentorId: mentor.userId },
      include: {
        reviewer: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.booking.count({
      where: { mentorId: mentor.userId, status: "COMPLETED" },
    }),
    session?.user ? getMenteeEntitlements(session.user.id) : Promise.resolve(null),
  ]);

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

  const backHref =
    session?.user?.role === "MENTEE" ? "/mentee/mentors" : "/mentors";

  return (
    <div className="min-h-screen bg-[#faf9f7] pb-20">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 md:px-8 md:pt-10">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition hover:border-navy/30 hover:text-navy"
        >
          <ArrowLeft size={13.5} />
          Back to mentors
        </Link>

        {/* Flagship Dark Navy Mentor Hero */}
        <div className="mt-5 mb-tray p-1.5">
          <section className="relative overflow-hidden rounded-[18px] bg-[#141c2c] px-6 py-7 text-white sm:px-8 sm:py-9">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(55% 90% at 95% 5%, rgba(212,160,23,0.22), transparent 65%), radial-gradient(40% 60% at 5% 95%, rgba(79,107,155,0.2), transparent 60%)",
              }}
            />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-2xl font-semibold text-white shadow-[0_14px_32px_rgba(0,0,0,0.3)] backdrop-blur-md">
                  {initials(mentor.user.firstName, mentor.user.lastName)}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                      <CheckCircle2 size={12} />
                      Verified mentor
                    </span>
                    {mentor.isFeatured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-honey px-2.5 py-0.5 text-[11px] font-bold text-navy">
                        <Award size={11} />
                        Featured
                      </span>
                    ) : null}
                  </div>

                  <h1 className="mt-2 font-display text-3xl leading-tight tracking-[-0.02em] text-white sm:text-4xl">
                    {mentor.user.firstName} {mentor.user.lastName.charAt(0)}.
                  </h1>
                  <p className="mt-1 text-[15px] text-white/80">
                    {mentor.designation || "Senior Mentor"}
                    {mentor.companyWorked ? ` · ${mentor.companyWorked}` : ""}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-white/70">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={13} className="text-honey" />
                      {[mentor.user.townCity, mentor.user.country]
                        .filter(Boolean)
                        .join(", ") || "Remote"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase size={13} className="text-honey" />
                      {mentor.yearsExperience} years experience
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-semibold tabular-nums text-white">
                      {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}
                      <span className="font-normal text-white/70">/ hr</span>
                    </span>
                    {avgRating ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <Star size={13} className="fill-honey text-honey" />
                        {avgRating.toFixed(1)} ({reviews.length} review
                        {reviews.length === 1 ? "" : "s"})
                      </span>
                    ) : null}
                    {completedCount > 0 ? (
                      <span>{completedCount} completed sessions</span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
                {canBook ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="#book-session"
                      className="btn-honey !h-10 !px-5 whitespace-nowrap text-[13px]"
                    >
                      <CalendarClock size={14} />
                      Request session
                    </a>
                    <form action={startConversationWithMentor}>
                      <input
                        type="hidden"
                        name="mentorUserId"
                        value={mentor.userId}
                      />
                      <SubmitButton
                        variant="secondary"
                        loadingText="Opening chat…"
                        className="!h-10 !px-4 !border-white/25 !bg-white/10 !text-white hover:!bg-white/20 whitespace-nowrap"
                      >
                        <MessageSquare size={14} className="shrink-0" />
                        <span>Message {mentor.user.firstName}</span>
                      </SubmitButton>
                    </form>
                  </div>
                ) : !loggedIn ? (
                  <Link
                    href="/register?role=mentee"
                    className="btn-honey !h-10 !px-5 whitespace-nowrap"
                  >
                    Join free to book
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        {/* Main 2-column body */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Left column: About, Expertise Matrix, Weekly Availability, Reviews */}
          <div className="space-y-5">
            <Tray>
              <section className="mb-card p-6 sm:p-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                  About {mentor.user.firstName}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink-soft">
                  {mentor.bio ||
                    "Experienced senior mentor supporting candidates through technical interviews, architecture reviews, live project demos, and career growth."}
                </p>

                <div className="mt-6 grid gap-3 rounded-xl border border-line bg-[#faf9f7] p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Mentoring style
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-navy">
                      Hands-on &amp; structured
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Platform safety
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-navy">
                      <ShieldCheck size={13.5} className="text-emerald-600" />
                      Protected sessions
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Availability note
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-navy">
                      {mentor.availability || "Weekly open slots"}
                    </p>
                  </div>
                </div>
              </section>
            </Tray>

            {/* Expertise Matrix */}
            <Tray>
              <section className="mb-card p-6 sm:p-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                  Expertise &amp; Credentials
                </p>
                <h2 className="mt-1 font-display text-2xl text-navy">
                  Areas {mentor.user.firstName} can help you master
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Skills
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mentor.skills.length > 0 ? (
                        mentor.skills.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border border-[#e8e5df] bg-[#faf9f7] px-3 py-1 text-[12px] font-medium text-navy"
                          >
                            {s.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-muted">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Technologies
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mentor.technologies.length > 0 ? (
                        mentor.technologies.map((t) => (
                          <span
                            key={t.id}
                            className="rounded-full bg-[#f2f0ec] px-3 py-1 text-[12px] font-medium text-navy"
                          >
                            {t.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-muted">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Industries
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mentor.industries.length > 0 ? (
                        mentor.industries.map((i) => (
                          <span
                            key={i.id}
                            className="rounded-full border border-line bg-white px-3 py-1 text-[12px] font-medium text-ink-soft"
                          >
                            {i.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-muted">—</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Certifications
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mentor.certifications.length > 0 ? (
                        mentor.certifications.map((c) => (
                          <span
                            key={c.id}
                            className="inline-flex items-center gap-1 rounded-full bg-honey/15 px-3 py-1 text-[12px] font-semibold text-navy"
                          >
                            <Award size={11.5} />
                            {c.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-muted">—</span>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </Tray>

            {/* Visual Weekly Availability Schedule */}
            <Tray>
              <section className="mb-card p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                      <CalendarClock size={12.5} />
                      Weekly Schedule
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-navy">
                      Open mentoring windows
                    </h2>
                  </div>
                  <StatusPill tone="success">
                    {mentor.weeklySlots.length > 0
                      ? `${mentor.weeklySlots.length} weekly slots`
                      : "Flexible hours"}
                  </StatusPill>
                </div>

                {mentor.weeklySlots.length > 0 ? (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {mentor.weeklySlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="font-semibold text-navy">
                          {WEEKDAYS[slot.weekday] || "Day"}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-ink-soft shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-[13.5px] text-ink-soft">
                    Request any weekday slot from the booking form and{" "}
                    {mentor.user.firstName} will confirm the exact time.
                  </p>
                )}
              </section>
            </Tray>

            {/* Verified Mentee Reviews */}
            <Tray>
              <section className="mb-card p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
                      Verified Reviews
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-navy">
                      What mentees say
                    </h2>
                  </div>
                  {avgRating ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf9f7] px-3 py-1 text-[13px] font-semibold text-navy">
                      <Star size={13.5} className="fill-honey text-honey-deep" />
                      {avgRating.toFixed(1)} / 5 ({reviews.length})
                    </span>
                  ) : null}
                </div>

                {reviews.length === 0 ? (
                  <p className="mt-3 text-[13.5px] text-ink-soft">
                    No written reviews yet. Complete a session with{" "}
                    {mentor.user.firstName} to leave the first verified review.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {reviews.map((rev) => (
                      <article
                        key={rev.id}
                        className="rounded-xl border border-line bg-[#faf9f7] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-semibold text-navy">
                            {rev.reviewer.firstName}{" "}
                            {rev.reviewer.lastName.charAt(0)}.
                          </p>
                          <div className="flex items-center gap-1 text-[12px] font-semibold text-navy">
                            <Star
                              size={12}
                              className="fill-honey text-honey-deep"
                            />
                            {rev.rating}.0
                          </div>
                        </div>
                        {rev.comment ? (
                          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                            {rev.comment}
                          </p>
                        ) : null}
                        <p className="mt-2 text-[11px] text-muted">
                          {rev.createdAt.toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </Tray>
          </div>

          {/* Right column: Sticky Booking Desk (independent scroll on desktop) */}
          <div
            id="book-session"
            className="scroll-mt-24 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1"
          >
            {canBook ? (
              <BookMentorForm
                mentorProfileId={mentor.id}
                mentorName={mentor.user.firstName}
                availability={mentor.weeklySlots.map((a) => ({
                  weekday: a.weekday,
                  startTime: a.startTime,
                  endTime: a.endTime,
                }))}
                entitlements={entitlements}
              />
            ) : (
              <Tray>
                <div className="mb-card p-6">
                  <StatusPill tone="warn">7-day free trial</StatusPill>
                  <h2 className="mt-3 font-display text-2xl text-navy">
                    Ready to work with {mentor.user.firstName}?
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">
                    Create a mentee account to request 1-on-1 sessions, share
                    project docs, and message mentors safely inside Mentorbees.
                  </p>
                  <Link
                    href={
                      loggedIn ? "/mentee/mentors" : "/register?role=mentee"
                    }
                    className="btn-primary mt-5 flex w-full justify-center"
                    style={{ color: "#ffffff" }}
                  >
                    {loggedIn ? "Go to mentee desk" : "Start free trial"}
                  </Link>
                </div>
              </Tray>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
