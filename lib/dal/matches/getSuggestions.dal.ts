import "server-only";
import { prisma } from "@/lib/prisma";
import { scoreMatch } from "@/lib/matching";
import { matchProfileSelect } from "@/lib/dal/matches/matchProfileSelect";

// Suggestions for one of her candidates, from her own cards.
export async function getSuggestions(userId: string, candidateId: string) {
  const self = await prisma.candidate.findFirst({
    where: { id: candidateId, userCandidates: { some: { userId } } },
    select: {
      ...matchProfileSelect,
      matchesAsA: { select: { candidateBId: true } },
      matchesAsB: { select: { candidateAId: true } },
    },
  });
  if (!self) throw new Error("NOT_FOUND");

  const tried = [
    ...self.matchesAsA.map((m) => m.candidateBId),
    ...self.matchesAsB.map((m) => m.candidateAId),
  ];
  const others = await prisma.candidate.findMany({
    where: {
      gender: self.gender === "male" ? "female" : "male",
      status: "active",
      id: { notIn: tried },
      userCandidates: { some: { userId } },
    },
    select: {
      ...matchProfileSelect,
      city: true,
      occupation: true,
      candidateImages: { select: { id: true }, orderBy: { uploadedAt: "asc" }, take: 1 },
    },
  });

  return others
    .flatMap((other) => {
      const result = scoreMatch(self, other);
      return result ? [{ candidate: other, result }] : [];
    })
    .sort((a, b) => b.result.score - a.result.score)
    .slice(0, 60);
}
