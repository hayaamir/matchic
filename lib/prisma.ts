import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const createClient = () =>
  new PrismaClient({
    // Keep the pool small: every serverless instance opens its own.
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 5 }),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
