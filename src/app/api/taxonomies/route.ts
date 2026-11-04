import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [skills, technologies, industries, certifications] = await Promise.all([
    prisma.skill.findMany({ orderBy: { name: "asc" } }),
    prisma.technology.findMany({ orderBy: { name: "asc" } }),
    prisma.industry.findMany({ orderBy: { name: "asc" } }),
    prisma.certification.findMany({ orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({
    skills,
    technologies,
    industries,
    certifications,
  });
}
