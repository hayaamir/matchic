import "server-only";
import { prisma } from "@/lib/prisma";
import { ageFrom } from "@/lib/schema";

export async function getShareRequests(userId: string) {
  const [incoming, outgoing] = await Promise.all([
    prisma.shareRequest.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, status: true, message: true, createdAt: true,
        requester: { select: { name: true, city: true } },
        candidate: { select: { id: true, firstName: true, lastName: true } },
        onBehalfOf: { select: { id: true, firstName: true, dateOfBirth: true } },
      },
    }),
    prisma.shareRequest.findMany({
      where: { requesterId: userId },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true, status: true, createdAt: true,
        onBehalfOf: { select: { id: true, firstName: true, lastName: true } },
        candidate: {
          select: { id: true, firstName: true, dateOfBirth: true, region: true, style: true },
        },
      },
    }),
  ]);

  return {
    incoming,
    // Until the owner approves, the other side stays anonymous here too.
    outgoing: outgoing.map(({ candidate, ...request }) => ({
      ...request,
      target: {
        id: request.status === "approved" ? candidate.id : null,
        name: request.status === "approved" ? candidate.firstName : null,
        age: ageFrom(candidate.dateOfBirth),
        region: candidate.region,
        style: candidate.style,
      },
    })),
  };
}
