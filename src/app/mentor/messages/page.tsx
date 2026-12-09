import { Suspense } from "react";
import { ChatInbox } from "@/components/chat/ChatInbox";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { auth } from "@/lib/auth";
import { listConversationsForUser } from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MentorMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    c?: string;
    sent?: string;
    interested?: string;
    tab?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const sp = await searchParams;

  const [conversations, supportRows] = await Promise.all([
    listConversationsForUser(session.user.id),
    prisma.contactMessage.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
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

  const supportMessages = supportRows.map((m) => ({
    id: m.id,
    message: m.message,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-4">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["sent", "interested"]} />
      </Suspense>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-navy sm:text-[28px]">
            Messages
          </h1>
          <p className="text-[13px] text-ink-soft">
            Guide mentees in-platform or message Mentorbees Support in one inbox.
          </p>
        </div>
      </div>

      <ChatInbox
        portal="mentor"
        threads={threads}
        activeId={activeId}
        messages={messages}
        peerName={peerName}
        supportMessages={supportMessages}
        initialView={sp.tab === "support" ? "support" : "chat"}
      />
    </div>
  );
}
