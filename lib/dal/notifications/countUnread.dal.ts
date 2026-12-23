import "server-only";
import { prisma } from "@/lib/prisma";

export async function countUnread(userId: string) {
  return prisma.notification.count({ where: { userId, readAt: null } });
}
