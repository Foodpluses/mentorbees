import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: true },
  });
  if (!post || !post.publishedAt) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-14 md:px-8">
      <Link href="/blog" className="text-sm font-medium text-ink-soft">
        ← Back to blogs
      </Link>
      <h1 className="mt-6 font-display text-4xl text-navy">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">
        {post.publishedAt.toLocaleDateString("en-GB")} ·{" "}
        {post.author
          ? `${post.author.firstName} ${post.author.lastName}`
          : "Mentorbees"}
      </p>
      <div className="mt-8 whitespace-pre-line leading-relaxed text-ink-soft">
        {post.content}
      </div>
    </article>
  );
}
