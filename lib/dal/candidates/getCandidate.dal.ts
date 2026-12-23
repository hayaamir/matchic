import "server-only";
import { prisma } from "@/lib/prisma";
import { getCandidateAccess } from "@/lib/dal/candidates/getCandidateAccess.dal";

export async function getCandidate(userId: string, candidateId: string) {
  const access = await getCandidateAccess(userId, candidateId);
  if (!access) return null;

  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: {
      references: true,
      candidateImages: { select: { id: true }, orderBy: { uploadedAt: "asc" } },
      userCandidates: {
        take: 1,
        select: { user: { select: { id: true, name: true, phone: true, city: true } } },
      },
    },
  });
  if (!candidate) return null;

  const { idNumber: _idNumber, phoneKey: _phoneKey, userCandidates, ...rest } = candidate;
  const base = { ...rest, owner: userCandidates[0]?.user ?? null, access };
  if (access === "owner") return base;

  const shared = { ...base, privateNotes: null, tags: [] as string[], needsReview: false };
  if (access === "full") return shared;
  return {
    ...shared,
    lastName: "",
    fullName: shared.firstName,
    phone: "",
    email: null,
    fatherName: null,
    motherName: null,
    references: [],
    candidateImages: [],
  };
}

export type CandidateDetails = NonNullable<Awaited<ReturnType<typeof getCandidate>>>;
