import "server-only";
import { prisma } from "@/lib/prisma";

export async function claimAdmin(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { role: "admin", approvedAt: new Date() },
  });
}
