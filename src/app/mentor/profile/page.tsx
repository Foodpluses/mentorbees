import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { MentorProfileForm } from "@/components/mentor/MentorProfileForm";
import { StarRating } from "@/components/ui/StarRating";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorProfilePage() {
  const session = await auth();
  if (!session?.user) return null;

  const [user, skills, technologies, industries, certifications, reviews] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
          mentorProfile: {
            include: {
              skills: { select: { id: true } },
              technologies: { select: { id: true } },
              industries: { select: { id: true } },
              certifications: { select: { id: true } },
            },
          },
        },
      }),
      prisma.skill.findMany({ orderBy: { name: "asc" } }),
      prisma.technology.findMany({ orderBy: { name: "asc" } }),
      prisma.industry.findMany({ orderBy: { name: "asc" } }),
      prisma.certification.findMany({ orderBy: { name: "asc" } }),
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

  const profile = user.mentorProfile;
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;
  const publicHref = profile ? `/mentors/${profile.id}` : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentor Workspace · Profile"
        title="Your mentor profile"
        subline="Update your bio, rate, skills, technologies, industries, and certifications — they sync to your public mentor card."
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
              Reviews show up here once mentees rate a completed booking with
              you.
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

      <MentorProfileForm
        initial={{
          firstName: user.firstName,
          lastName: user.lastName,
          mobile: user.mobile || "",
          townCity: user.townCity || "",
          country: user.country || "",
          designation: profile?.designation || "",
          companyWorked: profile?.companyWorked || "",
          availability: profile?.availability || "",
          hourlyRate: Number(profile?.hourlyRate || 0),
          yearsExperience: profile?.yearsExperience || 0,
          bio: profile?.bio || "",
          skillIds: profile?.skills.map((s) => s.id) || [],
          technologyIds: profile?.technologies.map((t) => t.id) || [],
          industryIds: profile?.industries.map((i) => i.id) || [],
          certificationIds: profile?.certifications.map((c) => c.id) || [],
        }}
        taxonomies={{
          skills,
          technologies,
          industries,
          certifications,
        }}
      />
    </div>
  );
}
