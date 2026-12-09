import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { issueSignupOtp } from "@/lib/email/otp";
import { isSignupOtpRequired } from "@/lib/email/settings";

const schema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase().trim();

    const required = await isSignupOtpRequired();
    if (!required) {
      return NextResponse.json({
        ok: true,
        otpRequired: false,
        message: "OTP not required",
      });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 400 },
      );
    }

    const issued = await issueSignupOtp({
      email,
      firstName: body.firstName,
    });

    return NextResponse.json({
      ok: true,
      otpRequired: true,
      expiresAt: issued.expiresAt.toISOString(),
      ttlMinutes: issued.ttlMinutes,
    });
  } catch (err) {
    console.error("[request-otp]", err);
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Enter a valid email address to continue." },
        { status: 400 },
      );
    }

    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as { code?: string }).code || "")
        : "";
    const response =
      err && typeof err === "object" && "response" in err
        ? String((err as { response?: string }).response || "")
        : "";

    if (
      code === "EENVELOPE" ||
      /domain does not accept mail|invalid DNS MX/i.test(response)
    ) {
      return NextResponse.json(
        {
          error:
            "We couldn’t deliver to that email address. Check it carefully and try again.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error:
          "We couldn’t send a verification email right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
