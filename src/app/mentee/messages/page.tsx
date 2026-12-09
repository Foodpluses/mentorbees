import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { ChatInbox } from "@/components/chat/ChatInbox";
import { SupportMessageForm } from "@/components/mentee/SupportMessageForm";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { listConversationsForUser } from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MenteeMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; sent?: string }>;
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
    const peer = c.mentorId === session.user.id ? c.mentee : c.mentor;
    const last = c.messages[0];
    return {
      id: c.id,
      peerName: `${peer.firstName} ${peer.lastName}`,
      peerRoleLabel: "Mentor",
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
        conversation.mentorId === session.user.id
          ? conversation.mentee
          : conversation.mentor;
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
    <div className="mx-auto max-w-5xl space-y-8">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["sent"]} />
      </Suspense>
      <div>
        <h1 className="font-display text-3xl text-navy">Messages</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Chat with mentors inside Mentorbees. Contact details stay off-platform
          by design.
        </p>
      </div>

      <ChatInbox
        portal="mentee"
        threads={threads}
        activeId={activeId}
        messages={messages}
        peerName={peerName}
      />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-navy">Support</h2>
          <p className="text-sm text-ink-soft">
            Need help from the Mentorbees team? Send a support note here.
          </p>
        </div>
        <SupportMessageForm />
        {supportMessages.length > 0 ? (
          <div className="space-y-2">
            {supportMessages.map((message) => (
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
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
