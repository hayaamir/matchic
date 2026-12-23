import "server-only";
import { prisma } from "@/lib/prisma";

export async function getCandidates(userId: string) {
  return prisma.candidate.findMany({
    where: { userCandidates: { some: { userId } } },
    orderBy: [{ needsReview: "desc" }, { status: "asc" }, { updatedAt: "desc" }],
    include: {
      candidateImages: { select: { id: true }, orderBy: { uploadedAt: "asc" }, take: 1 },
      _count: { select: { matchesAsA: true, matchesAsB: true } },
    },
  });
}

export type CandidateListItem = Awaited<ReturnType<typeof getCandidates>>[number];
