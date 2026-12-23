import "server-only";
import { prisma } from "@/lib/prisma";
import { ageFrom } from "@/lib/schema";
import { scoreMatch } from "@/lib/matching";
import { matchProfileSelect } from "@/lib/dal/matches/matchProfileSelect";

// Results leave this function without a name, city, photo or the owner's identity.
export async function searchNetwork(userId: string, candidateId: string) {
  const self = await prisma.candidate.findFirst({
    where: { id: candidateId, userCandidates: { some: { userId } } },
    select: matchProfileSelect,
  });
  if (!self) throw new Error("NOT_FOUND");

  const others = await prisma.candidate.findMany({
    where: {
      gender: self.gender === "male" ? "female" : "male",
      status: "active",
      networkVisible: true,
      needsReview: false,
      userCandidates: {
        none: { userId },
        some: { user: { isActive: true, approvedAt: { not: null } } },
      },
      matchesAsA: { none: { candidateBId: candidateId } },
      matchesAsB: { none: { candidateAId: candidateId } },
    },
    select: {
      ...matchProfileSelect,
      requestsForMe: {
        where: { requesterId: userId, onBehalfOfId: candidateId },
        select: { status: true },
      },
    },
  });

  return others
    .flatMap((other) => {
      const result = scoreMatch(self, other);
      if (!result || result.score < 50) return [];
      return [
        {
          id: other.id,
          gender: other.gender,
          age: ageFrom(other.dateOfBirth),
          region: other.region,
          style: other.style,
          sector: other.sector,
          requestStatus: other.requestsForMe[0]?.status ?? null,
          score: result.score,
          // Name warnings would give the hidden names away.
          criteria: result.criteria,
        },
      ];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
}

export type NetworkResult = Awaited<ReturnType<typeof searchNetwork>>[number];
