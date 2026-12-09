import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getAppConfig } from "@/lib/email/settings";
import { sendSignupOtpEmail } from "@/lib/email/send";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function issueSignupOtp(params: {
  email: string;
  firstName?: string;
}) {
  const email = params.email.toLowerCase().trim();
  const app = await getAppConfig();
  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + app.otpTtlMinutes * 60 * 1000);

  await prisma.emailOtp.updateMany({
    where: { email, purpose: "signup", consumedAt: null },
    data: { consumedAt: new Date() },
  });

  const row = await prisma.emailOtp.create({
    data: {
      email,
      purpose: "signup",
      codeHash,
      expiresAt,
    },
  });

  try {
    await sendSignupOtpEmail({
      to: email,
      code,
      firstName: params.firstName,
      ttlMinutes: app.otpTtlMinutes,
    });
  } catch (err) {
    await prisma.emailOtp.update({
      where: { id: row.id },
      data: { consumedAt: new Date() },
    });
    throw err;
  }

  return { expiresAt, ttlMinutes: app.otpTtlMinutes };
}

export async function verifySignupOtp(emailRaw: string, codeRaw: string) {
  const email = emailRaw.toLowerCase().trim();
  const code = codeRaw.trim();
  if (!/^\d{6}$/.test(code)) {
    return { ok: false as const, error: "Enter the 6-digit code from your email." };
  }

  const row = await prisma.emailOtp.findFirst({
    where: {
      email,
      purpose: "signup",
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!row) {
    return { ok: false as const, error: "No active verification code. Request a new one." };
  }
  if (row.expiresAt.getTime() < Date.now()) {
    return { ok: false as const, error: "That code has expired. Request a new one." };
  }
  if (row.attempts >= 5) {
    return { ok: false as const, error: "Too many attempts. Request a new code." };
  }

  const match = await bcrypt.compare(code, row.codeHash);
  if (!match) {
    await prisma.emailOtp.update({
      where: { id: row.id },
      data: { attempts: { increment: 1 } },
    });
    return { ok: false as const, error: "Incorrect code. Check your email and try again." };
  }

  await prisma.emailOtp.update({
    where: { id: row.id },
    data: { consumedAt: new Date() },
  });

  return { ok: true as const };
}
