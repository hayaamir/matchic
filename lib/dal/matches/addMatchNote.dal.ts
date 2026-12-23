import "server-only";
import { prisma } from "@/lib/prisma";

export async function addMatchNote(userId: string, matchId: string, text: string) {
  const match = await prisma.match.findFirst({
    where: { id: matchId, OR: [{ userAId: userId }, { userBId: userId }] },
    select: { id: true },
  });
  if (!match) throw new Error("NOT_FOUND");
  await prisma.matchEvent.create({ data: { matchId, userId, kind: "note", text } });
}
