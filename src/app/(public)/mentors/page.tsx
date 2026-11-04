import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MentorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim();

  const mentors = await prisma.mentorProfile.findMany({
    where: {
      isApproved: true,
      ...(query
        ? {
            OR: [
              { designation: { contains: query, mode: "insensitive" } },
              { bio: { contains: query, mode: "insensitive" } },
              {
                user: {
                  OR: [
                    { firstName: { contains: query, mode: "insensitive" } },
                    { lastName: { contains: query, mode: "insensitive" } },
                  ],
                },
              },
              { skills: { some: { name: { contains: query, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    include: {
      user: true,
      skills: true,
      technologies: true,
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="pb-20">
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            Browse mentors
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Filter by name or skill and find the right guide for your next role.
          </p>
          <form className="mt-8 max-w-xl rounded-[1.25rem] border border-line bg-white p-4 shadow-[var(--shadow)]">
            <label className="label-field" htmlFor="q">
              Name or skill
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="q"
                name="q"
                defaultValue={query}
                placeholder="Name"
                className="input-field"
              />
              <button type="submit" className="btn-primary whitespace-nowrap text-sm">
                Search
              </button>
              <Link href="/mentors" className="btn-secondary whitespace-nowrap text-sm">
                Reset
              </Link>
            </div>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-4 px-5 pt-10 md:px-8">
        {mentors.map((mentor) => (
          <article
            key={mentor.id}
            className="rounded-[1.5rem] border border-line bg-white p-6 shadow-[var(--shadow)]"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-cream">
                  {initials(mentor.user.firstName, mentor.user.lastName)}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-navy">
                    {mentor.user.firstName} {mentor.user.lastName.charAt(0)}{" "}
                    <span className="font-normal text-muted">
                      ({mentor.designation})
                    </span>
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    {mentor.user.townCity}, {mentor.user.country} ·{" "}
                    {formatMoney(Number(mentor.hourlyRate), mentor.rateCurrency)}/hr
                  </p>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
                    {mentor.bio}
                  </p>
                  <p className="mt-3 text-sm text-ink-soft">
                    <span className="font-semibold text-navy">Skills:</span>{" "}
                    {mentor.skills.map((s) => s.name).join(", ") || "—"}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    <span className="font-semibold text-navy">Technology:</span>{" "}
                    {mentor.technologies.map((t) => t.name).join(", ") || "—"}
                  </p>
                </div>
              </div>
              <Link
                href={`/mentors/${mentor.id}`}
                className="btn-primary h-fit whitespace-nowrap text-sm"
              >
                View
              </Link>
            </div>
          </article>
        ))}
        {mentors.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line bg-[#fafbfc] p-10 text-center text-ink-soft">
            No mentors matched that search.
          </p>
        )}
      </section>
    </div>
  );
}
