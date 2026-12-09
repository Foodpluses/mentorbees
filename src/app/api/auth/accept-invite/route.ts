import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyInviteToken } from "@/lib/invite-token";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const payload = verifyInviteToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: "This invite link is invalid or has expired." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
    },
  });

  if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Invited account was not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, user });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    token?: string;
    password?: string;
  };
  const token = String(body.token || "");
  const password = String(body.password || "");

  const payload = verifyInviteToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: "This invite link is invalid or has expired." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });
  if (!user || user.email.toLowerCase() !== payload.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Invited account was not found." },
      { status: 404 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      emailVerified: new Date(),
    },
  });

  return NextResponse.json({ ok: true, email: user.email });
}
