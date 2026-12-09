import { ArrowUpRight, BookOpen, Plus, Trash2 } from "lucide-react";
import {
  createMentorResource,
  deleteMentorResource,
} from "@/app/mentor/actions";
import { Field } from "@/components/admin/AdminForm";
import { EmptyPanel, PageHeader, Panel, StatusPill } from "@/components/ui/Surface";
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
      <PageHeader
        eyebrow="Mentor Workspace · Resources"
        title="Mentee Resources"
        subline="Curate checklists, reference links, and videos to share with your mentees."
      />

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.25fr]">
        <Panel
          title="Add a resource"
          caption="Publish a link, doc, or walkthrough video."
          delay={40}
        >
          <form action={createMentorResource} className="space-y-3 p-4 sm:p-5">
            <Field label="Title">
              <input
                name="title"
                required
                className="input-field"
                placeholder="API testing checklist"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Kind">
                <select name="kind" className="input-field" defaultValue="link">
                  <option value="link">Link</option>
                  <option value="doc">Doc</option>
                  <option value="video">Video</option>
                </select>
              </Field>
              <Field label="URL">
                <input
                  name="url"
                  type="url"
                  className="input-field"
                  placeholder="https://"
                />
              </Field>
            </div>
            <Field label="Notes">
              <textarea
                name="notes"
                rows={3}
                className="input-field"
                placeholder="How should mentees use this?"
              />
            </Field>
            <button
              type="submit"
              className="btn-primary w-full text-[12.5px] sm:w-auto"
              style={{ color: "#ffffff" }}
            >
              <Plus size={14} />
              Add resource
            </button>
          </form>
        </Panel>

        <Panel
          title="Published library"
          caption="Shared items visible in your mentoring toolkit."
          badge={<StatusPill tone="neutral">{resources.length}</StatusPill>}
          delay={90}
        >
          {resources.length === 0 ? (
            <EmptyPanel
              icon={BookOpen}
              title="No resources uploaded yet"
              description="Add your first checklist, guide, or video link on the left."
            />
          ) : (
            <ul className="divide-y divide-[#ece9e3]">
              {resources.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-start justify-between gap-3 p-4 transition hover:bg-[#faf9f7]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14px] font-semibold text-navy">
                        {r.title}
                      </p>
                      <StatusPill tone="warn">{r.kind}</StatusPill>
                    </div>
                    {r.notes ? (
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                        {r.notes}
                      </p>
                    ) : null}
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy hover:underline"
                      >
                        Open link
                        <ArrowUpRight size={12.5} />
                      </a>
                    ) : null}
                  </div>
                  <form action={deleteMentorResource}>
                    <input type="hidden" name="id" value={r.id} />
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-danger/20 bg-white px-2.5 text-[11.5px] font-semibold text-danger transition hover:bg-danger/5"
                    >
                      <Trash2 size={12} />
                      Remove
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
