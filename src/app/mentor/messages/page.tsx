import { Suspense } from "react";
import { sendMentorSupportMessage } from "@/app/mentor/actions";
import { Field } from "@/components/admin/AdminForm";
import { ChatInbox } from "@/components/chat/ChatInbox";
import { HiveScene } from "@/components/illustrations/LearningScenes";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { listConversationsForUser } from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; sent?: string; interested?: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const sp = await searchParams;

  const [conversations, supportMessages] = await Promise.all([
    listConversationsForUser(session.user.id),
    prisma.contactMessage.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const threads = conversations.map((c) => {
    const peer = c.menteeId === session.user.id ? c.mentor : c.mentee;
    const last = c.messages[0];
    return {
      id: c.id,
      peerName: `${peer.firstName} ${peer.lastName}`,
      peerRoleLabel: "Mentee",
      lastPreview: last?.body || null,
      lastAt: last?.createdAt?.toISOString() || null,
      unread: Boolean(
        last && last.senderId !== session.user.id && !last.readAt,
      ),
    };
  });

  const activeId =
    sp.c || (threads.length > 0 ? threads[0].id : null) || undefined;

  let messages: Array<{
    id: string;
    body: string;
    mine: boolean;
    createdAt: string;
  }> = [];
  let peerName: string | undefined;

  if (activeId) {
    const conversation = conversations.find((c) => c.id === activeId);
    if (conversation) {
      const peer =
        conversation.menteeId === session.user.id
          ? conversation.mentor
          : conversation.mentee;
      peerName = `${peer.firstName} ${peer.lastName}`;

      await prisma.chatMessage.updateMany({
        where: {
          conversationId: activeId,
          senderId: { not: session.user.id },
          readAt: null,
        },
        data: { readAt: new Date() },
      });

      const rows = await prisma.chatMessage.findMany({
        where: { conversationId: activeId },
        orderBy: { createdAt: "asc" },
        take: 200,
      });
      messages = rows.map((m) => ({
        id: m.id,
        body: m.body,
        mine: m.senderId === session.user.id,
        createdAt: m.createdAt.toISOString(),
      }));
    }
  }

  return (
    <div className="space-y-8">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["sent", "interested"]} />
      </Suspense>
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <h1 className="font-display text-3xl text-navy">Messages</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Guide mentees in-platform. Phone numbers and personal contacts stay
            blocked in chat.
          </p>
        </div>
        <HiveScene className="hidden max-h-[140px] lg:block" />
      </div>

      <ChatInbox
        portal="mentor"
        threads={threads}
        activeId={activeId}
        messages={messages}
        peerName={peerName}
      />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-navy">Support</h2>
        <form
          action={sendMentorSupportMessage}
          className="space-y-3 rounded-xl border border-line bg-white p-5"
        >
          <Field label="Message Mentorbees">
            <textarea
              name="message"
              required
              rows={4}
              className="input-field"
              placeholder="Ask about scheduling, payouts, or profile approval…"
            />
          </Field>
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Send to support
          </button>
        </form>
        <ul className="space-y-2">
          {supportMessages.map((m) => (
            <li
              key={m.id}
              className="rounded-xl border border-line bg-white px-4 py-3"
            >
              <p className="text-[12px] text-muted">
                {m.createdAt.toLocaleString("en-GB")} ·{" "}
                {m.isRead ? "Read" : "Sent"}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">
                {m.message}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
