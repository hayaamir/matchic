import "server-only";
import { prisma } from "@/lib/prisma";

export async function ownsCandidate(userId: string, candidateId: string) {
  return (await prisma.userCandidate.count({ where: { userId, candidateId } })) > 0;
}
