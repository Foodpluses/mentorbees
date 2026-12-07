import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Field } from "@/components/admin/AdminForm";
import { sendMenteeSupportMessage } from "@/app/mentee/actions";

export const dynamic = "force-dynamic";

export default async function MenteeMessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const sp = await searchParams;

  const messages = await prisma.contactMessage.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Messages</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Reach Mentorbees support for interview notes, billing, or session help.
        </p>
      </div>

      {sp.sent === "1" && (
        <div className="rounded-md border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
          Message sent. We will reply by email.
        </div>
      )}

      <form
        action={sendMenteeSupportMessage}
        className="space-y-4 rounded-xl border border-line bg-white p-5"
      >
        <Field label="Subject">
          <input
            name="subject"
            className="input-field"
            placeholder="e.g. Need more detail on CGI interview notes"
          />
        </Field>
        <Field label="Message">
          <textarea
            name="message"
            required
            rows={5}
            className="input-field"
            placeholder="How can we help?"
          />
        </Field>
        <button
          type="submit"
          className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          Send message
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
          Your recent messages
        </h2>
        {messages.length === 0 ? (
          <div className="rounded-xl border border-line bg-white p-5 text-sm text-ink-soft">
            No messages yet.
          </div>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              className="rounded-xl border border-line bg-white p-4"
            >
              <p className="text-[12px] text-muted">
                {message.createdAt.toLocaleString("en-GB")} ·{" "}
                {message.isRead ? "Seen by admin" : "Awaiting review"}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">
                {message.message}
              </p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
