import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MenteeMentorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();

  const mentors = await prisma.mentorProfile.findMany({
    where: {
      isApproved: true,
      ...(q
        ? {
            OR: [
              { designation: { contains: q, mode: "insensitive" } },
              { bio: { contains: q, mode: "insensitive" } },
              { user: { firstName: { contains: q, mode: "insensitive" } } },
              { user: { lastName: { contains: q, mode: "insensitive" } } },
              { skills: { some: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    include: {
      user: true,
      skills: { take: 4 },
      technologies: { take: 3 },
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: 24,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-navy">Our mentors</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Practise interviews, demos, and assessments with people who have done the work.
          </p>
        </div>
        <form className="flex w-full gap-2 sm:max-w-sm">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search skills or names"
            className="input-field"
          />
          <button type="submit" className="btn-primary !rounded-md !px-4 text-sm">
            Search
          </button>
        </form>
      </div>

      {mentors.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-8 text-sm text-ink-soft">
          No mentors match that search.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {mentors.map((mentor) => (
            <article
              key={mentor.id}
              className="flex flex-col rounded-xl border border-line bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eef1f5] text-xs font-semibold text-navy">
                    {initials(mentor.user.firstName, mentor.user.lastName)}
                  </span>
                  <div>
                    <h2 className="font-semibold text-navy">
                      {mentor.user.firstName} {mentor.user.lastName}
                    </h2>
                    <p className="text-[13px] text-ink-soft">
                      {mentor.designation || "Mentor"}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/mentors/${mentor.id}`}
                  className="rounded-md bg-navy px-2.5 py-1.5 text-[12px] font-semibold text-white"
                  style={{ color: "#ffffff" }}
                >
                  Book / view
                </Link>
              </div>
              <p className="mt-3 text-[12px] text-muted">
                {[mentor.user.townCity, mentor.user.country].filter(Boolean).join(", ") ||
                  "Remote"}{" "}
                · {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr
              </p>
              <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-ink-soft">
                {mentor.bio || "Experienced mentor ready to help with interviews and delivery."}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {mentor.skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full bg-[#eef1f5] px-2.5 py-1 text-[11px] font-medium text-navy"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
