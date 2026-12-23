import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ownsCandidate } from "@/lib/dal/candidates/ownsCandidate.dal";

export async function createShareRequest(
  requesterId: string,
  data: { candidateId: string; onBehalfOfId: string; message?: string }
) {
  if (!(await ownsCandidate(requesterId, data.onBehalfOfId))) throw new Error("NOT_FOUND");

  const target = await prisma.candidate.findFirst({
    where: {
      id: data.candidateId,
      networkVisible: true,
      needsReview: false,
      status: "active",
      userCandidates: { none: { userId: requesterId } },
    },
    select: {
      gender: true,
      firstName: true,
      userCandidates: {
        where: { user: { isActive: true, approvedAt: { not: null } } },
        select: { userId: true },
        take: 1,
      },
    },
  });
  const ownerId = target?.userCandidates[0]?.userId;
  const mine = await prisma.candidate.findUnique({
    where: { id: data.onBehalfOfId },
    select: { gender: true },
  });
  if (!target || !ownerId || mine?.gender === target.gender) throw new Error("NOT_FOUND");

  try {
    await prisma.$transaction([
      prisma.shareRequest.create({ data: { ...data, requesterId, ownerId } }),
      prisma.notification.create({
        data: { userId: ownerId, title: `בקשת היכרות חדשה עבור ${target.firstName}`, href: "/network" },
      }),
    ]);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new Error("REQUEST_EXISTS");
    throw e;
  }
}
