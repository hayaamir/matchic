import "server-only";
import { prisma } from "@/lib/prisma";
import { ownsCandidate } from "@/lib/dal/candidates/ownsCandidate.dal";

export const maxPhotos = 6;

export async function addPhoto(
  userId: string,
  candidateId: string,
  photo: { data: Uint8Array<ArrayBuffer>; format: string }
) {
  if (!(await ownsCandidate(userId, candidateId))) throw new Error("NOT_FOUND");
  if ((await prisma.candidateImage.count({ where: { candidateId } })) >= maxPhotos)
    throw new Error("TOO_MANY_PHOTOS");
  return prisma.candidateImage.create({
    data: { candidateId, ...photo },
    select: { id: true },
  });
}
