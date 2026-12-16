import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifySignupOtp } from "@/lib/email/otp";
import { sendMentorOnboardingNotice } from "@/lib/email/send";
import { isSignupOtpRequired } from "@/lib/email/settings";

const schema = z.object({
  role: z.enum(["mentee", "mentor"]),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  mobile: z.string().min(5),
  password: z.string().min(8),
  townCity: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().min(1),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/)
    .default("GBP"),
  skillIds: z.array(z.string()).min(1),
  technologyIds: z.array(z.string()).min(1),
  industryIds: z.array(z.string()).optional(),
  certificationIds: z.array(z.string()).optional(),
  designation: z.string().optional(),
  bio: z.string().optional(),
  companyWorked: z.string().optional(),
  availability: z.string().optional(),
  availabilitySlots: z
    .array(
      z.object({
        weekday: z.number().int().min(0).max(6),
        startTime: z.string().min(4).max(5),
        endTime: z.string().min(4).max(5),
      }),
    )
    .optional(),
  yearsExperience: z.number().optional(),
  hourlyRate: z.number().optional(),
  plan: z.string().optional(),
  otp: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const email = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 400 },
      );
    }

    const otpRequired = await isSignupOtpRequired();
    if (otpRequired) {
      const verified = await verifySignupOtp(email, body.otp || "");
      if (!verified.ok) {
        return NextResponse.json({ error: verified.error }, { status: 400 });
      }
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const role = body.role === "mentor" ? Role.MENTOR : Role.MENTEE;

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: body.firstName,
        lastName: body.lastName,
        mobile: body.mobile,
        role,
        townCity: body.townCity,
        postalCode: body.postalCode,
        country: body.country,
        currency: body.currency,
        emailVerified: otpRequired ? new Date() : null,
      },
    });

    if (role === Role.MENTEE) {
      await prisma.menteeProfile.create({
        data: {
          userId: user.id,
          skills: { connect: body.skillIds.map((id) => ({ id })) },
          technologies: {
            connect: body.technologyIds.map((id) => ({ id })),
          },
        },
      });

      const plan = await prisma.plan.findUnique({
        where: { slug: body.plan || "freemium" },
      });
      if (plan) {
        const trialEnds = new Date();
        trialEnds.setDate(trialEnds.getDate() + 7);
        await prisma.subscription.create({
          data: {
            userId: user.id,
            planId: plan.id,
            status: "TRIALING",
            trialEndsAt: trialEnds,
            currentPeriodEnd: trialEnds,
          },
        });
      }
    } else {
      const createdMentor = await prisma.mentorProfile.create({
        data: {
          userId: user.id,
          designation: body.designation?.trim() || null,
          bio: body.bio?.trim() || null,
          companyWorked: body.companyWorked,
          availability: body.availability,
          yearsExperience: body.yearsExperience || 0,
          hourlyRate: body.hourlyRate || 0,
          rateCurrency: body.currency,
          isApproved: false,
          skills: { connect: body.skillIds.map((id) => ({ id })) },
          technologies: {
            connect: body.technologyIds.map((id) => ({ id })),
          },
          industries: {
            connect: (body.industryIds || []).map((id) => ({ id })),
          },
          certifications: {
            connect: (body.certificationIds || []).map((id) => ({ id })),
          },
        },
      });

      if (body.availabilitySlots && body.availabilitySlots.length > 0) {
        await prisma.mentorAvailability.createMany({
          data: body.availabilitySlots.map((slot) => ({
            mentorProfileId: createdMentor.id,
            weekday: slot.weekday,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })),
          skipDuplicates: true,
        });
      }

      // Mentors also get a mentee desk so they can switch workspaces.
      await prisma.menteeProfile.create({
        data: {
          userId: user.id,
          skills: { connect: body.skillIds.map((id) => ({ id })) },
          technologies: {
            connect: body.technologyIds.map((id) => ({ id })),
          },
        },
      });

      const plan = await prisma.plan.findUnique({
        where: { slug: "freemium" },
      });
      if (plan) {
        const trialEnds = new Date();
        trialEnds.setDate(trialEnds.getDate() + 7);
        await prisma.subscription.create({
          data: {
            userId: user.id,
            planId: plan.id,
            status: "TRIALING",
            trialEndsAt: trialEnds,
            currentPeriodEnd: trialEnds,
          },
        });
      }

      const [skills, technologies, industries, certifications] =
        await Promise.all([
          prisma.skill.findMany({
            where: { id: { in: body.skillIds } },
            select: { name: true },
          }),
          prisma.technology.findMany({
            where: { id: { in: body.technologyIds } },
            select: { name: true },
          }),
          prisma.industry.findMany({
            where: { id: { in: body.industryIds || [] } },
            select: { name: true },
          }),
          prisma.certification.findMany({
            where: { id: { in: body.certificationIds || [] } },
            select: { name: true },
          }),
        ]);

      void sendMentorOnboardingNotice({
        userId: user.id,
        firstName: body.firstName,
        lastName: body.lastName,
        email,
        mobile: body.mobile,
        townCity: body.townCity,
        country: body.country,
        companyWorked: body.companyWorked,
        availability: body.availability,
        yearsExperience: body.yearsExperience,
        hourlyRate: body.hourlyRate,
        currency: body.currency,
        skills: skills.map((s) => s.name),
        technologies: technologies.map((t) => t.name),
        industries: industries.map((i) => i.name),
        certifications: certifications.map((c) => c.name),
      }).catch((err) => {
        console.error("[mentor-onboarding-notice]", err);
      });
    }

    return NextResponse.json({ ok: true, id: user.id });
  } catch (error) {
    console.error(error);
    if (error instanceof z.ZodError) {
      const first = error.issues[0];
      const field = first?.path?.join(".") || "details";
      return NextResponse.json(
        { error: `Please check ${field}: ${first?.message || "invalid value"}.` },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Unable to create account. Check your details and try again." },
      { status: 400 },
    );
  }
}
