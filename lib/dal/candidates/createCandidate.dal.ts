import "server-only";
import { prisma } from "@/lib/prisma";
import type { CandidateFormData } from "@/lib/schema";
import { candidateRow } from "@/lib/dal/candidates/candidateRow";

export async function createCandidate(userId: string, data: CandidateFormData) {
  return prisma.candidate.create({
    data: {
      ...candidateRow(data),
      privateNotes: data.privateNotes ?? null,
      references: { create: data.references },
      userCandidates: { create: { userId } },
    },
    select: { id: true },
  });
}
