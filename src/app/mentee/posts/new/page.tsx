import { prisma } from "@/lib/prisma";
import { NewPostForm } from "@/components/mentee/NewPostForm";

export const dynamic = "force-dynamic";

export default async function NewMenteePostPage() {
  const [industries, skills, technologies] = await Promise.all([
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, take: 80 }),
    prisma.technology.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Post a job</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Share a user story, assessment, or interview task you need help with.
        </p>
      </div>
      <NewPostForm
        industries={industries}
        skills={skills}
        technologies={technologies}
      />
    </div>
  );
}
