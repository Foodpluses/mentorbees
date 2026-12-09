import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Role } from "@prisma/client";
import {
  defaultActivePortal,
  ensureMenteeProfileForMentor,
  getUserPortalFlags,
  type ActivePortal,
} from "@/lib/portal";

declare module "next-auth" {
  interface User {
    role: Role;
    firstName: string;
    lastName: string;
    hasMentor?: boolean;
    hasMentee?: boolean;
    activePortal?: ActivePortal;
  }
  interface Session {
    user: {
      id: string;
      email: string;
      role: Role;
      firstName: string;
      lastName: string;
      name?: string | null;
      image?: string | null;
      hasMentor: boolean;
      hasMentee: boolean;
      activePortal: ActivePortal;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    firstName: string;
    lastName: string;
    hasMentor: boolean;
    hasMentee: boolean;
    activePortal: ActivePortal;
  }
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });
        if (!user) return null;

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) return null;

        if (user.role === "MENTOR") {
          await ensureMenteeProfileForMentor(user.id);
        }

        const flags = await getUserPortalFlags(user.id);

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          name: `${user.firstName} ${user.lastName}`,
          image: user.imageUrl,
          hasMentor: flags.hasMentor,
          hasMentee: flags.hasMentee,
          activePortal: defaultActivePortal(flags),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.hasMentor = Boolean(user.hasMentor);
        token.hasMentee = Boolean(user.hasMentee);
        token.activePortal =
          user.activePortal ||
          defaultActivePortal({
            hasMentor: Boolean(user.hasMentor),
            hasMentee: Boolean(user.hasMentee),
            role: user.role,
          });
      }

      if (trigger === "update" && session) {
        const nextPortal = (session as { activePortal?: ActivePortal })
          .activePortal;
        if (nextPortal === "mentor" || nextPortal === "mentee") {
          if (nextPortal === "mentee") {
            await ensureMenteeProfileForMentor(token.id);
          }
          const flags = await getUserPortalFlags(token.id);
          if (nextPortal === "mentor" && flags.hasMentor) {
            token.activePortal = "mentor";
          }
          if (nextPortal === "mentee" && flags.hasMentee) {
            token.activePortal = "mentee";
          }
          token.hasMentor = flags.hasMentor;
          token.hasMentee = flags.hasMentee;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.hasMentor = Boolean(token.hasMentor);
        session.user.hasMentee = Boolean(token.hasMentee);
        session.user.activePortal = token.activePortal || "mentee";
      }
      return session;
    },
  },
});
