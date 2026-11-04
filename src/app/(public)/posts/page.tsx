import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  const posts = await prisma.jobPost.findMany({
    include: {
      postedBy: true,
      industries: true,
      skills: true,
      technologies: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="pb-20">
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            Current Job Posts
          </h1>
          <p className="mt-3 text-ink-soft">
            Open help requests from mentees across the community.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-5 pt-10 md:grid-cols-2 md:px-8">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-[1.5rem] border border-line bg-white p-6 shadow-[var(--shadow-soft)]"
          >
            <h2 className="font-display text-2xl text-navy">{post.title}</h2>
            <p className="mt-2 text-xs text-muted">
              Posted by {post.postedBy.firstName} {post.postedBy.lastName.charAt(0)} ·{" "}
              {post.createdAt.toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {post.description}
            </p>
            <p className="mt-4 text-xs text-ink-soft">
              <span className="font-semibold text-navy">Industry required:</span>{" "}
              {post.industries.map((i) => i.name).join(", ") || "—"}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              <span className="font-semibold text-navy">Skills required:</span>{" "}
              {post.skills.map((s) => s.name).join(", ") || "—"}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              <span className="font-semibold text-navy">Technologies required:</span>{" "}
              {post.technologies.map((t) => t.name).join(", ") || "—"}
            </p>
          </article>
        ))}
        {posts.length === 0 && (
          <p className="text-sm text-ink-soft md:col-span-2">
            No open posts yet.
          </p>
        )}
      </section>
      <div className="mx-auto mt-10 max-w-6xl px-5 md:px-8">
        <Link href="/register?role=mentee" className="btn-primary text-sm">
          Post a request
        </Link>
      </div>
    </div>
  );
}
