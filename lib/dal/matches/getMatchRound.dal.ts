import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { stablePairs } from "@/lib/matching";
import { matchProfileSelect } from "@/lib/dal/matches/matchProfileSelect";

const noOpenMatch = { none: { stage: { notIn: ["engaged", "declined"] } } } satisfies Prisma.MatchListRelationFilter;

// One round over everyone who is waiting and has no open proposal: at most one suggestion each.
export async function getMatchRound(userId: string) {
  const [people, tried] = await Promise.all([
    prisma.candidate.findMany({
      where: {
        status: "active",
        needsReview: false,
        userCandidates: { some: { userId } },
        matchesAsA: noOpenMatch,
        matchesAsB: noOpenMatch,
      },
      select: {
        ...matchProfileSelect,
        candidateImages: { select: { id: true }, orderBy: { uploadedAt: "asc" }, take: 1 },
      },
      take: 1000,
    }),
    prisma.match.findMany({
      where: { OR: [{ userAId: userId }, { userBId: userId }] },
      select: { candidateAId: true, candidateBId: true },
    }),
  ]);
  return stablePairs(
    people.filter((p) => p.gender === "male"),
    people.filter((p) => p.gender === "female"),
    { exclude: new Set(tried.map((m) => `${m.candidateAId}:${m.candidateBId}`)) }
  );
}
