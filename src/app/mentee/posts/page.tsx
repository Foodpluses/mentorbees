import Link from "next/link";
import {
  Clock3,
  MessageSquare,
  Paperclip,
  Plus,
  UserRound,
} from "lucide-react";
import { Suspense } from "react";
import { respondToJobInterest } from "@/app/interactions/actions";
import { updateMenteeJobStatus } from "@/app/mentee/actions";
import { StarRating } from "@/components/ui/StarRating";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

function statusMeta(status: string) {
  if (status === "OPEN") return { label: "Open for applications", cls: "bg-emerald-50 text-emerald-800" };
  if (status === "IN_PROGRESS") return { label: "Mentor hired", cls: "bg-honey/20 text-navy" };
  return { label: "Closed", cls: "bg-[#f2f0ec] text-muted" };
}

export default async function MenteePostsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const posts = await prisma.jobPost.findMany({
    where: { postedById: session.user.id },
    include: {
      industries: true,
      skills: true,
      technologies: true,
      attachments: true,
      interests: {
        include: {
          mentor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              reviewsReceived: { select: { rating: true } },
              mentorProfile: {
                select: {
                  id: true,
                  designation: true,
                  companyWorked: true,
                  yearsExperience: true,
                  hourlyRate: true,
                  rateCurrency: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const open = posts.filter((p) => p.status === "OPEN").length;
  const applications = posts.reduce((sum, p) => sum + p.interests.length, 0);

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["updated", "created"]} />
      </Suspense>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
            Mentee workspace · Jobs
          </p>
          <h1 className="mt-1 font-display text-3xl text-navy">Your posted jobs</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {open} open · {applications} mentor application{applications === 1 ? "" : "s"}. Compare applicants and hire the one you want.
          </p>
        </div>
        <Link
          href="/mentee/posts/new"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-navy px-5 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          <Plus size={14} />
          Post a job
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="mb-tray p-1.5">
          <div className="mb-card p-10 text-center">
            <p className="font-display text-2xl text-navy">No jobs posted yet</p>
            <p className="mt-1.5 text-[13.5px] text-ink-soft">
              Post a request and mentors can apply to help you.
            </p>
            <Link
              href="/mentee/posts/new"
              className="mt-4 inline-flex text-[13px] font-semibold text-navy hover:underline"
            >
              Create your first job
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const meta = statusMeta(post.status);
            const hired = post.interests.find((i) => i.status === "ACCEPTED");
            const tags = [
              ...post.technologies.map((t) => t.name),
              ...post.skills.map((s) => s.name),
              ...post.industries.map((i) => i.name),
            ];
            return (
              <article key={post.id} className="mb-tray p-1.5">
                <div className="mb-card overflow-hidden">
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.cls}`}>
                            {meta.label}
                          </span>
                          <span className="text-[11.5px] text-muted">
                            Posted{" "}
                            {post.createdAt.toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <h2 className="mt-2 font-display text-[1.6rem] leading-tight text-navy">
                          {post.title}
                        </h2>
                        <p className="mt-2 max-w-3xl whitespace-pre-wrap text-[14px] leading-relaxed text-ink-soft">
                          {post.description}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          {post.duration ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f2ee] px-2.5 py-0.5 text-[11.5px] font-semibold text-navy">
                              <Clock3 size={11} />
                              {post.duration}
                            </span>
                          ) : null}
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#e8e5df] bg-[#faf9f7] px-2.5 py-0.5 text-[11px] font-medium text-navy"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        {post.attachments.length > 0 ? (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Paperclip size={13} className="text-muted" />
                            {post.attachments.map((file) => (
                              <a
                                key={file.id}
                                href={file.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full border border-[#e4e1db] bg-[#faf9f7] px-2.5 py-1 text-[11.5px] font-medium text-navy hover:border-navy/30"
                              >
                                {file.fileName}
                              </a>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      {post.status !== "CLOSED" ? (
                        <form action={updateMenteeJobStatus}>
                          <input type="hidden" name="id" value={post.id} />
                          <input type="hidden" name="status" value="CLOSED" />
                          <button
                            type="submit"
                            className="rounded-full border border-[#e4e1db] px-3.5 py-1.5 text-[12px] font-semibold text-ink-soft hover:text-navy"
                          >
                            Close job
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </div>

                  <div className="border-t border-[#ece9e3] bg-[#faf9f7]/70 px-5 py-5 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
                        Mentor applications ({post.interests.length})
                      </p>
                      {hired ? (
                        <p className="text-[12px] font-semibold text-navy">
                          Hired {hired.mentor.firstName} {hired.mentor.lastName}
                        </p>
                      ) : null}
                    </div>

                    {post.interests.length === 0 ? (
                      <p className="mt-3 rounded-xl border border-dashed border-[#e4e1db] bg-white px-4 py-6 text-center text-[13px] text-ink-soft">
                        No applications yet. Mentors will see this job on the job board.
                      </p>
                    ) : (
                      <div className="mt-3 grid gap-3 lg:grid-cols-2">
                        {post.interests.map((interest) => {
                          const reviews = interest.mentor.reviewsReceived;
                          const avg =
                            reviews.length > 0
                              ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
                              : null;
                          const profile = interest.mentor.mentorProfile;
                          return (
                            <div
                              key={interest.id}
                              className={`rounded-2xl border bg-white p-4 ${
                                interest.status === "ACCEPTED"
                                  ? "border-honey shadow-[0_8px_24px_-16px_rgba(20,28,44,0.4)]"
                                  : interest.status === "DECLINED"
                                    ? "border-[#ece9e3] opacity-70"
                                    : "border-[#ece9e3]"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span
                                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-[12px] font-semibold text-white"
                                  style={{ color: "#ffffff" }}
                                >
                                  {initials(interest.mentor.firstName, interest.mentor.lastName)}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-[14px] font-semibold text-navy">
                                      {interest.mentor.firstName} {interest.mentor.lastName}
                                    </p>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                        interest.status === "ACCEPTED"
                                          ? "bg-honey/25 text-navy"
                                          : interest.status === "DECLINED"
                                            ? "bg-[#f2f0ec] text-muted"
                                            : "bg-emerald-50 text-emerald-800"
                                      }`}
                                    >
                                      {interest.status === "ACCEPTED"
                                        ? "Hired"
                                        : interest.status === "DECLINED"
                                          ? "Not selected"
                                          : "Applied"}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[12px] text-ink-soft">
                                    {[
                                      profile?.designation,
                                      profile?.companyWorked,
                                      profile?.yearsExperience
                                        ? `${profile.yearsExperience}y exp`
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                  <div className="mt-1">
                                    <StarRating
                                      value={avg}
                                      reviewCount={reviews.length}
                                      showValue
                                      size={12}
                                    />
                                  </div>
                                </div>
                              </div>

                              {interest.message ? (
                                <p className="mt-3 rounded-xl bg-[#faf9f7] px-3 py-2.5 text-[13px] leading-relaxed text-ink-soft">
                                  “{interest.message}”
                                </p>
                              ) : null}

                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                {profile ? (
                                  <Link
                                    href={`/mentors/${profile.id}`}
                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-navy"
                                  >
                                    <UserRound size={12} />
                                    Profile
                                  </Link>
                                ) : null}
                                {interest.status === "PENDING" && post.status === "OPEN" ? (
                                  <>
                                    <form action={respondToJobInterest}>
                                      <input type="hidden" name="interestId" value={interest.id} />
                                      <input type="hidden" name="decision" value="accept" />
                                      <button
                                        type="submit"
                                        className="inline-flex h-8 items-center rounded-full bg-navy px-4 text-[12px] font-semibold text-white"
                                        style={{ color: "#ffffff" }}
                                      >
                                        Hire
                                      </button>
                                    </form>
                                    <form action={respondToJobInterest}>
                                      <input type="hidden" name="interestId" value={interest.id} />
                                      <input type="hidden" name="decision" value="decline" />
                                      <button
                                        type="submit"
                                        className="inline-flex h-8 items-center rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft"
                                      >
                                        Decline
                                      </button>
                                    </form>
                                  </>
                                ) : null}
                                {interest.status === "ACCEPTED" || interest.status === "PENDING" ? (
                                  <Link
                                    href="/mentee/messages"
                                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft hover:text-navy"
                                  >
                                    <MessageSquare size={12} />
                                    Chat
                                  </Link>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
