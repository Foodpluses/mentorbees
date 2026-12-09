import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendChatMessage } from "@/lib/interactions/chat";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId")?.trim();
  if (!conversationId) {
    return NextResponse.json(
      { error: "conversationId required" },
      { status: 400 },
    );
  }

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, menteeId: true, mentorId: true },
  });
  if (
    !conversation ||
    (conversation.menteeId !== session.user.id &&
      conversation.mentorId !== session.user.id)
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.chatMessage.updateMany({
    where: {
      conversationId: conversation.id,
      senderId: { not: session.user.id },
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  const rows = await prisma.chatMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 200,
    select: { id: true, body: true, senderId: true, createdAt: true },
  });

  return NextResponse.json({
    ok: true,
    messages: rows.map((m) => ({
      id: m.id,
      body: m.body,
      mine: m.senderId === session.user.id,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { ok: false, error: "Please sign in again to send messages." },
      { status: 401 },
    );
  }

  try {
    const payload = (await request.json()) as {
      conversationId?: string;
      body?: string;
    };
    const conversationId = String(payload.conversationId || "").trim();
    const body = String(payload.body || "").trim();

    if (!conversationId) {
      return NextResponse.json(
        { ok: false, error: "Select a conversation first." },
        { status: 400 },
      );
    }

    const message = await sendChatMessage({
      conversationId,
      senderId: session.user.id,
      body,
    });

    return NextResponse.json({
      ok: true,
      message: {
        id: message.id,
        body: message.body,
        mine: true,
        createdAt: message.createdAt.toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Could not send message. Please try again.",
      },
      { status: 400 },
    );
  }
}
