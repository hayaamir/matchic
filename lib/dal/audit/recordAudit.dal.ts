import "server-only";
import { prisma } from "@/lib/prisma";

export async function recordAudit(userId: string, action: string, entityId?: string) {
  await prisma.auditLog.create({ data: { userId, action, entityId } });
}
