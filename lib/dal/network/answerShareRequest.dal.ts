import "server-only";
import { prisma } from "@/lib/prisma";

export async function answerShareRequest(ownerId: string, id: string, approve: boolean) {
  return prisma.$transaction(async (tx) => {
    // Claiming the pending row first makes a double click harmless.
    const claimed = await tx.shareRequest.updateMany({
      where: { id, ownerId, status: "pending" },
      data: { status: approve ? "approved" : "declined", answeredAt: new Date() },
    });
    if (claimed.count === 0) throw new Error("NOT_FOUND");

    const request = await tx.shareRequest.findUniqueOrThrow({
      where: { id },
      include: { candidate: true, onBehalfOf: true },
    });
    if (!approve) {
      await tx.notification.create({
        data: {
          userId: request.requesterId,
          title: `הבקשה עבור ${request.onBehalfOf.firstName} לא אושרה`,
          href: "/network",
        },
      });
      return null;
    }

    const targetIsMan = request.candidate.gender === "male";
    const pair = {
      candidateAId: targetIsMan ? request.candidateId : request.onBehalfOfId,
      candidateBId: targetIsMan ? request.onBehalfOfId : request.candidateId,
    };
    const match = await tx.match.upsert({
      where: { candidateAId_candidateBId: pair },
      update: {},
      create: {
        ...pair,
        userAId: targetIsMan ? ownerId : request.requesterId,
        userBId: targetIsMan ? request.requesterId : ownerId,
        events: { create: { userId: ownerId, kind: "stage", text: "idea" } },
      },
    });
    await tx.notification.create({
      data: {
        userId: request.requesterId,
        title: `הבקשה עבור ${request.onBehalfOf.firstName} אושרה`,
        href: `/matches/${match.id}`,
      },
    });
    return match.id;
  });
}
