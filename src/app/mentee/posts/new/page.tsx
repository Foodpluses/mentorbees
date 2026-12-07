import { prisma } from "@/lib/prisma";
import { Field } from "@/components/admin/AdminForm";
import { createMenteeJobPost } from "@/app/mentee/actions";

export const dynamic = "force-dynamic";

export default async function NewMenteePostPage() {
  const [industries, skills] = await Promise.all([
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, take: 40 }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Post a job</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Share a user story, assessment, or interview task you need help with.
        </p>
      </div>

      <form
        action={createMenteeJobPost}
        className="space-y-4 rounded-xl border border-line bg-white p-5 sm:p-6"
      >
        <Field label="Title">
          <input
            name="title"
            required
            className="input-field"
            placeholder="e.g. Need help with a registration user story"
          />
        </Field>
        <Field label="Description">
          <textarea
            name="description"
            required
            rows={6}
            className="input-field"
            placeholder="Context, acceptance criteria, and what kind of help you need."
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Industry">
            <select name="industryId" className="input-field" defaultValue="">
              <option value="">Optional</option>
              {industries.map((industry) => (
                <option key={industry.id} value={industry.id}>
                  {industry.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Skill">
            <select name="skillId" className="input-field" defaultValue="">
              <option value="">Optional</option>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-navy text-[13px] font-semibold text-white sm:w-auto sm:px-6"
          style={{ color: "#ffffff" }}
        >
          Publish request
        </button>
      </form>
    </div>
  );
}
