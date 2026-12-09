import {
  createMentorResource,
  deleteMentorResource,
} from "@/app/mentor/actions";
import { BooksScene } from "@/components/illustrations/LearningScenes";
import { Field } from "@/components/admin/AdminForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorResourcesPage() {
  const session = await auth();
  if (!session?.user) return null;

  const resources = await prisma.mentorResource.findMany({
    where: { mentorId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Resources</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Share learning links and docs with your mentees.
          </p>
        </div>
        <BooksScene className="hidden max-h-[140px] lg:block" />
      </div>

      <form
        action={createMentorResource}
        className="space-y-3 rounded-xl border border-line bg-white p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Title">
            <input name="title" required className="input-field" placeholder="API testing checklist" />
          </Field>
          <Field label="Kind">
            <select name="kind" className="input-field" defaultValue="link">
              <option value="link">Link</option>
              <option value="doc">Doc</option>
              <option value="video">Video</option>
            </select>
          </Field>
          <Field label="URL" className="sm:col-span-2">
            <input name="url" type="url" className="input-field" placeholder="https://" />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <textarea name="notes" rows={3} className="input-field" />
          </Field>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Add resource
        </button>
      </form>

      <ul className="space-y-2">
        {resources.length === 0 ? (
          <li className="rounded-xl border border-dashed border-line bg-white px-4 py-8 text-center text-sm text-ink-soft">
            No resources uploaded yet.
          </li>
        ) : (
          resources.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-white px-4 py-4"
            >
              <div>
                <p className="font-semibold text-navy">{r.title}</p>
                <p className="mt-1 text-[12px] uppercase tracking-[0.1em] text-muted">
                  {r.kind}
                </p>
                {r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-sm font-medium text-navy underline-offset-2 hover:underline"
                  >
                    Open link
                  </a>
                ) : null}
                {r.notes ? (
                  <p className="mt-2 text-sm text-ink-soft">{r.notes}</p>
                ) : null}
              </div>
              <form action={deleteMentorResource}>
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className="text-[12px] font-semibold text-danger">
                  Delete
                </button>
              </form>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
