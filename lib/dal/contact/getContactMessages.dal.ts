import "server-only";
import { prisma } from "@/lib/prisma";

export async function getContactMessages() {
  return prisma.contactMessage.findMany({
    where: { handledAt: null },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
