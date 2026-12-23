import "server-only";
import { prisma } from "@/lib/prisma";

// Only an idea can be erased. Anything that was really proposed stays in the history.
export async function deleteMatch(userId: string, id: string) {
  const removed = await prisma.match.deleteMany({
    where: { id, stage: "idea", OR: [{ userAId: userId }, { userBId: userId }] },
  });
  if (removed.count === 0) throw new Error("NOT_FOUND");
}
