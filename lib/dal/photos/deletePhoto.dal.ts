import "server-only";
import { prisma } from "@/lib/prisma";

export async function deletePhoto(userId: string, photoId: string) {
  const removed = await prisma.candidateImage.deleteMany({
    where: { id: photoId, candidate: { userCandidates: { some: { userId } } } },
  });
  if (removed.count === 0) throw new Error("NOT_FOUND");
}
