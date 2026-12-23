import "server-only";
import { prisma } from "@/lib/prisma";
import { ownsCandidate } from "@/lib/dal/candidates/ownsCandidate.dal";

export async function createTask(
  userId: string,
  data: { title: string; dueAt?: Date; candidateId?: string; matchId?: string }
) {
  if (data.candidateId && !(await ownsCandidate(userId, data.candidateId)))
    throw new Error("NOT_FOUND");
  if (data.matchId) {
    const mine = await prisma.match.count({
      where: { id: data.matchId, OR: [{ userAId: userId }, { userBId: userId }] },
    });
    if (mine === 0) throw new Error("NOT_FOUND");
  }
  return prisma.task.create({ data: { userId, ...data }, select: { id: true } });
}
