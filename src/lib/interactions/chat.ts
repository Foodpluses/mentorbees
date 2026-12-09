import { prisma } from "@/lib/prisma";
import { assertNoContactSharing } from "@/lib/safety/contact-filter";

export async function getOrCreateConversation(params: {
  menteeId: string;
  mentorId: string;
}) {
  if (params.menteeId === params.mentorId) {
    throw new Error("You can’t message yourself.");
  }

  const [mentee, mentor] = await Promise.all([
    prisma.user.findUnique({
      where: { id: params.menteeId },
      select: {
        id: true,
        menteeProfile: { select: { id: true } },
        role: true,
      },
    }),
    prisma.user.findUnique({
      where: { id: params.mentorId },
      select: {
        id: true,
        mentorProfile: { select: { id: true, isApproved: true } },
        role: true,
      },
    }),
  ]);

  if (!mentee?.menteeProfile && mentee?.role !== "ADMIN") {
    throw new Error("Only mentee desks can start mentoring chats.");
  }
  if (!mentor?.mentorProfile?.isApproved && mentor?.role !== "ADMIN") {
    throw new Error("That mentor isn’t available yet.");
  }

  return prisma.conversation.upsert({
    where: {
      menteeId_mentorId: {
        menteeId: params.menteeId,
        mentorId: params.mentorId,
      },
    },
    update: {},
    create: {
      menteeId: params.menteeId,
      mentorId: params.mentorId,
    },
  });
}

export async function sendChatMessage(params: {
  conversationId: string;
  senderId: string;
  body: string;
}) {
  const body = params.body.trim();
  if (!body) throw new Error("Write a message first.");
  if (body.length > 4000) throw new Error("Message is too long.");

  const conversation = await prisma.conversation.findUnique({
    where: { id: params.conversationId },
  });
  if (!conversation) throw new Error("Conversation not found.");
  if (
    params.senderId !== conversation.menteeId &&
    params.senderId !== conversation.mentorId
  ) {
    throw new Error("You’re not part of this conversation.");
  }

  // Fetch recent messages from this sender in the last 30 minutes to catch
  // split phone numbers or emails dripped across multiple messages.
  const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
  const recent = await prisma.chatMessage.findMany({
    where: {
      conversationId: conversation.id,
      senderId: params.senderId,
      createdAt: { gte: thirtyMinsAgo },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { body: true },
  });
  const recentBodies = recent.reverse().map((r) => r.body);

  assertNoContactSharing(body, recentBodies);

  const [message] = await prisma.$transaction([
    prisma.chatMessage.create({
      data: {
        conversationId: conversation.id,
        senderId: params.senderId,
        body,
      },
    }),
    prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    }),
  ]);

  return message;
}

export async function listConversationsForUser(userId: string) {
  return prisma.conversation.findMany({
    where: {
      OR: [{ menteeId: userId }, { mentorId: userId }],
    },
    include: {
      mentee: {
        select: { id: true, firstName: true, lastName: true, imageUrl: true },
      },
      mentor: {
        select: { id: true, firstName: true, lastName: true, imageUrl: true },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true, createdAt: true, senderId: true, readAt: true },
      },
    },
    orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
  });
}
