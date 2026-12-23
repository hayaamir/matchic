import "server-only";
import { prisma } from "@/lib/prisma";

export async function clearRateLimit(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}
