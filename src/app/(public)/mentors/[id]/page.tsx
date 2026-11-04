import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mentor = await prisma.mentorProfile.findUnique({
    where: { id },
    include: {
      user: true,
      skills: true,
      technologies: true,
      industries: true,
      certifications: true,
    },
  });

  if (!mentor || !mentor.isApproved) notFound();

  return (
    <div className="mx-auto max-w-4xl px-5 py-14 md:px-8">
      <Link href="/mentors" className="text-sm font-medium text-ink-soft">
        ← Back to mentors
      </Link>
      <article className="mt-6 rounded-[2rem] border border-line bg-white p-8 shadow-[var(--shadow)]">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-navy text-lg font-semibold text-cream">
            {initials(mentor.user.firstName, mentor.user.lastName)}
          </div>
          <div>
            <h1 className="font-display text-3xl text-navy">
              {mentor.user.firstName} {mentor.user.lastName.charAt(0)}
            </h1>
            <p className="mt-1 text-ink-soft">{mentor.designation}</p>
            <p className="mt-2 text-sm text-muted">
              {mentor.user.townCity}, {mentor.user.country} ·{" "}
              {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr ·{" "}
              {mentor.yearsExperience} years experience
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
          Availability: {mentor.availability || "Contact for schedule"}
        </p>
        <Link href="/register?role=mentee" className="btn-primary mt-8 inline-flex">
          Book with this mentor
        </Link>
      </article>
    </div>
  );
}
