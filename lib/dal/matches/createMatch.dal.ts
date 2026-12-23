import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isImpossible, scoreMatch } from "@/lib/matching";
import { matchProfileSelect } from "@/lib/dal/matches/matchProfileSelect";
import { getCandidateAccess } from "@/lib/dal/candidates/getCandidateAccess.dal";

export async function createMatch(userId: string, firstId: string, secondId: string) {
  const access = await Promise.all([
    getCandidateAccess(userId, firstId),
    getCandidateAccess(userId, secondId),
  ]);
  if (!access.includes("owner") || access.some((a) => a !== "owner" && a !== "full"))
    throw new Error("NOT_FOUND");

  const people = await prisma.candidate.findMany({
    where: { id: { in: [firstId, secondId] } },
    select: { ...matchProfileSelect, userCandidates: { select: { userId: true }, take: 1 } },
  });
  const man = people.find((p) => p.gender === "male");
  const woman = people.find((p) => p.gender === "female");
  // Age alone may be overruled by the matchmaker, so only the hard rules stop her here.
  if (!man || !woman) throw new Error("SAME_GENDER");
  if (man.isCohen && woman.maritalStatus === "divorced") throw new Error("NOT_ALLOWED");

  try {
    return await prisma.match.create({
      data: {
        candidateAId: man.id,
        candidateBId: woman.id,
        userAId: man.userCandidates[0]?.userId ?? userId,
        userBId: woman.userCandidates[0]?.userId ?? userId,
        score: isImpossible(man, woman) ? null : scoreMatch(man, woman)?.score,
        events: { create: { userId, kind: "stage", text: "idea" } },
      },
      select: { id: true },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new Error("MATCH_EXISTS");
    throw e;
  }
}
