import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { updateMentorProfile } from "@/app/mentor/actions";
import { Field } from "@/components/admin/AdminForm";
import { DeskScene } from "@/components/illustrations/LearningScenes";
import { StarRating } from "@/components/ui/StarRating";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorProfilePage() {
  const session = await auth();
  if (!session?.user) return null;

  const [user, skills, reviews] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { mentorProfile: { include: { skills: true } } },
    }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, take: 50 }),
    prisma.review.findMany({
      where: { mentorId: session.user.id },
      include: {
        reviewer: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);
  if (!user) return null;

  const selected = new Set(user.mentorProfile?.skills.map((s) => s.id));
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;
  const publicHref = user.mentorProfile
    ? `/mentors/${user.mentorProfile.id}`
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Workspace · Profile"
        title="Your mentor profile"
        subline="Keep your public mentor card accurate. Ratings from completed sessions appear here and on your public page."
        actions={
          publicHref ? (
            <Link
              href={publicHref}
              className="btn-secondary text-[12.5px]"
              target="_blank"
            >
              View public profile
              <ExternalLink size={13} />
            </Link>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Tray delay={40}>
          <div className="mb-hero-card px-6 py-7 sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
              Public rating
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-display text-[2.4rem] leading-none text-white tabular-nums">
                  {avgRating != null ? avgRating.toFixed(1) : "—"}
                </p>
                <p className="mt-1.5 text-[13px] text-white/70">
                  {reviews.length === 0
                    ? "No reviews yet — complete sessions to collect ratings."
                    : `From ${reviews.length} verified mentee review${
                        reviews.length === 1 ? "" : "s"
                      }`}
                </p>
              </div>
              <StarRating
                value={avgRating}
                reviewCount={reviews.length}
                showValue
                size={18}
                tone="dark"
              />
            </div>
          </div>
        </Tray>

        <Panel
          title="Recent reviews"
          caption="What mentees wrote after completed sessions."
          badge={
            <StatusPill tone={reviews.length > 0 ? "success" : "neutral"}>
              {reviews.length} total
            </StatusPill>
          }
          delay={70}
        >
          {reviews.length === 0 ? (
            <p className="p-5 text-[13px] text-ink-soft">
              Reviews show up here once mentees rate a completed booking with you.
            </p>
          ) : (
            <div className="divide-y divide-[#ece9e3]">
              {reviews.slice(0, 5).map((rev) => (
                <article key={rev.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold text-navy">
                      {rev.reviewer.firstName} {rev.reviewer.lastName.charAt(0)}.
                    </p>
                    <StarRating value={rev.rating} size={12} showValue />
                  </div>
                  {rev.comment ? (
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">
                      {rev.comment}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-[11px] text-muted">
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
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <form
          action={updateMentorProfile}
          className="space-y-4 rounded-2xl border border-[#e8e5df] bg-white p-5 sm:p-6"
        >
          <div>
            <h2 className="text-[14.5px] font-semibold text-navy">
              Profile details
            </h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              Updates appear on your public mentor card and booking page.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name">
              <input
                name="firstName"
                required
                defaultValue={user.firstName}
                className="input-field"
              />
            </Field>
            <Field label="Last name">
              <input
                name="lastName"
                required
                defaultValue={user.lastName}
                className="input-field"
              />
            </Field>
            <Field label="Mobile">
              <input
                name="mobile"
                defaultValue={user.mobile || ""}
                className="input-field"
              />
            </Field>
            <Field label="Designation">
              <input
                name="designation"
                defaultValue={user.mentorProfile?.designation || ""}
                className="input-field"
              />
            </Field>
            <Field label="Town / City">
              <input
                name="townCity"
                defaultValue={user.townCity || ""}
                className="input-field"
              />
            </Field>
            <Field label="Country">
              <input
                name="country"
                defaultValue={user.country || ""}
                className="input-field"
              />
            </Field>
            <Field label="Company worked">
              <input
                name="companyWorked"
                defaultValue={user.mentorProfile?.companyWorked || ""}
                className="input-field"
              />
            </Field>
            <Field label="Availability note">
              <input
                name="availability"
                defaultValue={user.mentorProfile?.availability || ""}
                className="input-field"
              />
            </Field>
            <Field label="Hourly rate">
              <input
                name="hourlyRate"
                type="number"
                step="0.01"
                defaultValue={Number(user.mentorProfile?.hourlyRate || 0)}
                className="input-field"
              />
            </Field>
            <Field label="Years experience">
              <input
                name="yearsExperience"
                type="number"
                defaultValue={user.mentorProfile?.yearsExperience || 0}
                className="input-field"
              />
            </Field>
            <Field label="Bio" className="sm:col-span-2">
              <textarea
                name="bio"
                rows={4}
                defaultValue={user.mentorProfile?.bio || ""}
                className="input-field"
              />
            </Field>
          </div>

          <div>
            <p className="mb-2 text-[12px] font-semibold text-navy">Skills</p>
            <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-line bg-[#faf9f7] p-3 sm:grid-cols-3">
              {skills.map((s) => (
                <label
                  key={s.id}
                  className="flex items-center gap-2 text-[12px] text-ink-soft"
                >
                  <input
                    type="checkbox"
                    name="skillIds"
                    value={s.id}
                    defaultChecked={selected.has(s.id)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <SubmitButton loadingText="Saving profile…">
              Save profile
            </SubmitButton>
          </div>
        </form>

        <DeskScene className="hidden max-h-[180px] lg:block" />
      </div>
    </div>
  );
}
