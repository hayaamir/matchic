import "server-only";
import { prisma } from "@/lib/prisma";

export async function getTasks(userId: string, { openOnly = false } = {}) {
  return prisma.task.findMany({
    where: { userId, ...(openOnly ? { doneAt: null } : {}) },
    orderBy: [{ doneAt: { sort: "desc", nulls: "first" } }, { dueAt: { sort: "asc", nulls: "last" } }],
    take: 200,
    include: {
      candidate: { select: { id: true, firstName: true, lastName: true } },
      match: {
        select: {
          id: true,
          candidateA: { select: { firstName: true } },
          candidateB: { select: { firstName: true } },
        },
      },
    },
  });
}

export type TaskItem = Awaited<ReturnType<typeof getTasks>>[number];
