import "server-only";
import { prisma } from "@/lib/prisma";

export async function deleteCandidate(userId: string, id: string) {
  const removed = await prisma.candidate.deleteMany({
    where: { id, userCandidates: { some: { userId } } },
  });
  if (removed.count === 0) throw new Error("NOT_FOUND");
}
