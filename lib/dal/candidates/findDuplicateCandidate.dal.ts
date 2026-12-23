import "server-only";
import { prisma } from "@/lib/prisma";
import { phoneKey } from "@/lib/phone";

// Only among her own candidates: telling her that a number exists elsewhere would leak it.
export async function findDuplicateCandidate(userId: string, phone: string, exceptId?: string) {
  const key = phoneKey(phone);
  if (!key) return null;
  return prisma.candidate.findFirst({
    where: {
      phoneKey: key,
      userCandidates: { some: { userId } },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
    select: { id: true, firstName: true, lastName: true },
  });
}
