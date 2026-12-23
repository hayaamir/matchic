import "server-only";
import { prisma } from "@/lib/prisma";
import { getCandidateAccess } from "@/lib/dal/candidates/getCandidateAccess.dal";

export async function getPhoto(userId: string, photoId: string) {
  const photo = await prisma.candidateImage.findUnique({ where: { id: photoId } });
  if (!photo?.data) return null;
  const access = await getCandidateAccess(userId, photo.candidateId);
  return access === "owner" || access === "full"
    ? { data: photo.data, format: photo.format }
    : null;
}
