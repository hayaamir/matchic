import "server-only";
import { prisma } from "@/lib/prisma";

// Either side can end the sharing. Removing the row closes the profile, the phone number and
// the photos for both of them at once, and leaves the way open for a new request later.
export async function revokeShareRequest(userId: string, id: string) {
  return prisma.$transaction(async (tx) => {
    const request = await tx.shareRequest.findFirst({
      where: { id, status: "approved", OR: [{ ownerId: userId }, { requesterId: userId }] },
      select: { ownerId: true, requesterId: true, onBehalfOf: { select: { firstName: true } }, candidate: { select: { firstName: true } } },
    });
    if (!request) throw new Error("NOT_FOUND");

    const removed = await tx.shareRequest.deleteMany({ where: { id, status: "approved" } });
    if (removed.count === 0) throw new Error("NOT_FOUND");
    await tx.notification.create({
      data: {
        userId: request.ownerId === userId ? request.requesterId : request.ownerId,
        title: `הגישה ההדדית לפרופילים של ${request.candidate.firstName} ו${request.onBehalfOf.firstName} נסגרה`,
        href: "/network",
      },
    });
  });
}
