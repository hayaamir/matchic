import "server-only";
import { prisma } from "@/lib/prisma";
import type { CandidateStatus } from "@/lib/schema";

export async function patchCandidate(
  userId: string,
  id: string,
  data: {
    status?: CandidateStatus;
    privateNotes?: string | null;
    networkVisible?: boolean;
    needsReview?: boolean;
  }
) {
  const changed = await prisma.candidate.updateMany({
    where: { id, userCandidates: { some: { userId } } },
    data,
  });
  if (changed.count === 0) throw new Error("NOT_FOUND");
}
