import "server-only";
import { prisma } from "@/lib/prisma";
import type { CandidateFormData } from "@/lib/schema";
import { candidateRow } from "@/lib/dal/candidates/candidateRow";
import { ownsCandidate } from "@/lib/dal/candidates/ownsCandidate.dal";

export async function updateCandidate(userId: string, id: string, data: CandidateFormData) {
  if (!(await ownsCandidate(userId, id))) throw new Error("NOT_FOUND");
  return prisma.candidate.update({
    where: { id },
    data: {
      ...candidateRow(data),
      privateNotes: data.privateNotes ?? null,
      needsReview: false,
      references: { deleteMany: {}, create: data.references },
    },
    select: { id: true },
  });
}
