import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { publishedAt: { not: null } },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });

  return (
    <div className="pb-20">
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            Latest blogs
          </h1>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-5 pt-10 md:grid-cols-2 md:px-8">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-[1.5rem] border border-line bg-white p-6 shadow-[var(--shadow)]"
          >
            <h2 className="font-display text-2xl text-navy">{post.title}</h2>
            <p className="mt-2 text-xs text-muted">
              Posted on{" "}
              {post.publishedAt?.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}{" "}
              by{" "}
              {post.author
                ? `${post.author.firstName} ${post.author.lastName}`
                : "Mentorbees"}
            </p>
            <p className="mt-4 text-sm text-ink-soft">{post.excerpt}</p>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-5 inline-flex text-sm font-semibold text-navy"
            >
              Read more
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}
