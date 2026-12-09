import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signInviteToken } from "@/lib/invite-token";
import { sendMail } from "@/lib/email/send";
import {
  emailButton,
  emailHeading,
  emailMuted,
  emailText,
  getAppBaseUrl,
  renderEmailDocument,
} from "@/lib/email/template";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
    townCity?: string;
    country?: string;
  };

  const firstName = String(body.firstName || "").trim();
  const lastName = String(body.lastName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const roleRaw = String(body.role || "MENTEE").toUpperCase();
  const role: Role =
    roleRaw === "ADMIN" || roleRaw === "MENTOR" ? (roleRaw as Role) : "MENTEE";
  const townCity = String(body.townCity || "").trim() || null;
  const country = String(body.country || "").trim() || null;

  if (!firstName || !lastName || !email || !email.includes("@")) {
    return NextResponse.json(
      { error: "First name, last name, and a valid email are required." },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 },
    );
  }

  // Random unguessable hash until the invited user sets their own password
  const placeholderHash = await bcrypt.hash(
    crypto.randomBytes(24).toString("hex"),
    10,
  );

  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      role,
      townCity,
      country,
      passwordHash: placeholderHash,
      menteeProfile: role === "MENTEE" ? { create: {} } : undefined,
      mentorProfile:
        role === "MENTOR"
          ? { create: { isApproved: true, designation: "Mentor" } }
          : undefined,
    },
  });

  const token = signInviteToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const origin =
    req.headers.get("origin") || getAppBaseUrl();
  const inviteUrl = `${origin.replace(/\/$/, "")}/invite/accept?token=${encodeURIComponent(token)}`;

  let emailSent = false;
  let emailError: string | null = null;
  try {
    const roleLabel =
      role === "ADMIN" ? "Admin" : role === "MENTOR" ? "Mentor" : "Mentee";
    const html = await renderEmailDocument({
      title: "You’re invited to Mentorbees",
      preheader: `Set your password to join Mentorbees as a ${roleLabel}.`,
      bodyHtml: [
        emailHeading(`Welcome to Mentorbees, ${firstName}`),
        emailText(
          `You’ve been invited to join Mentorbees as a ${roleLabel}. Click the button below to set your password and open your workspace.`,
        ),
        emailButton("Accept invite & set password", inviteUrl),
        emailMuted(
          "This invite link expires in 7 days. If you weren’t expecting this email, you can safely ignore it.",
        ),
      ].join(""),
    });
    await sendMail({
      to: user.email,
      subject: "You’re invited to Mentorbees — set your password",
      html,
      text: `Hi ${firstName},\n\nYou’ve been invited to Mentorbees as a ${roleLabel}.\nAccept your invite and set your password here:\n${inviteUrl}\n\nThis link expires in 7 days.`,
    });
    emailSent = true;
  } catch (err) {
    emailError =
      err instanceof Error ? err.message : "Email could not be sent.";
  }

  return NextResponse.json({
    ok: true,
    inviteUrl,
    emailSent,
    emailError,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  });
}
