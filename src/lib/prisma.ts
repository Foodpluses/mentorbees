import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

type DelegateProbe = {
  emailOtp?: { findMany?: unknown };
  conversation?: { findMany?: unknown };
  chatMessage?: { findMany?: unknown };
  jobInterest?: { findMany?: unknown };
};

function clientIsCurrent(client: PrismaClient) {
  // Hot reload can keep a PrismaClient created before `prisma generate`
  // added newer models. Require the latest interaction delegates.
  const c = client as DelegateProbe;
  return (
    typeof c.emailOtp?.findMany === "function" &&
    typeof c.conversation?.findMany === "function" &&
    typeof c.chatMessage?.findMany === "function" &&
    typeof c.jobInterest?.findMany === "function"
  );
}

function getPrismaClient() {
  const existing = globalForPrisma.prisma;
  if (existing && clientIsCurrent(existing)) return existing;
  if (existing) {
    void existing.$disconnect().catch(() => undefined);
  }
  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}

/** Lazy client so Next.js/Turbopack picks up regenerated Prisma models. */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, prop, receiver);
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});
