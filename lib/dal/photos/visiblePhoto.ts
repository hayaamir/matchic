import "server-only";
import type { Prisma } from "@prisma/client";

// The first photo of a person in a shared proposal, only for a matchmaker who may open it.
// The same rule as "owner" and "full" in getCandidateAccess, written as a query for lists.
export const visiblePhoto = (userId: string) => {
  const approved = { status: "approved" as const };
  return {
    select: { id: true },
    orderBy: { uploadedAt: "asc" },
    take: 1,
    where: {
      candidate: {
        OR: [
          { userCandidates: { some: { userId } } },
          { requestsForMe: { some: { requesterId: userId, ...approved } } },
          { requestsOnBehalf: { some: { ownerId: userId, ...approved } } },
        ],
      },
    },
  } satisfies Prisma.Candidate$candidateImagesArgs;
};
