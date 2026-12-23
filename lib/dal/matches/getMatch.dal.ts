import "server-only";
import { prisma } from "@/lib/prisma";
import { visiblePhoto } from "@/lib/dal/photos/visiblePhoto";

export async function getMatch(userId: string, id: string) {
  const person = {
    include: { candidateImages: visiblePhoto(userId) },
    omit: { privateNotes: true, tags: true, idNumber: true, phoneKey: true },
  } as const;
  return prisma.match.findFirst({
    where: { id, OR: [{ userAId: userId }, { userBId: userId }] },
    include: {
      candidateA: person,
      candidateB: person,
      userA: { select: { id: true, name: true, phone: true } },
      userB: { select: { id: true, name: true, phone: true } },
      events: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
      tasks: { where: { userId }, orderBy: [{ doneAt: "asc" }, { dueAt: "asc" }] },
    },
  });
}
