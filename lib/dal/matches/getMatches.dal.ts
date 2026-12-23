import "server-only";
import { prisma } from "@/lib/prisma";

const person = {
  select: {
    id: true, firstName: true, lastName: true, dateOfBirth: true, city: true, gender: true,
    candidateImages: { select: { id: true }, orderBy: { uploadedAt: "asc" }, take: 1 },
  },
} as const;

export async function getMatches(userId: string, candidateId?: string) {
  return prisma.match.findMany({
    where: {
      OR: [{ userAId: userId }, { userBId: userId }],
      ...(candidateId
        ? { AND: { OR: [{ candidateAId: candidateId }, { candidateBId: candidateId }] } }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      candidateA: person,
      candidateB: person,
      userA: { select: { id: true, name: true } },
      userB: { select: { id: true, name: true } },
      tasks: { where: { userId, doneAt: null }, orderBy: { dueAt: "asc" }, take: 1 },
    },
  });
}

export type MatchListItem = Awaited<ReturnType<typeof getMatches>>[number];
