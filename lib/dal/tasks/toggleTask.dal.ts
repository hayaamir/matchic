import "server-only";
import { prisma } from "@/lib/prisma";

export async function toggleTask(userId: string, id: string, done: boolean) {
  const changed = await prisma.task.updateMany({
    where: { id, userId },
    data: { doneAt: done ? new Date() : null },
  });
  if (changed.count === 0) throw new Error("NOT_FOUND");
}
