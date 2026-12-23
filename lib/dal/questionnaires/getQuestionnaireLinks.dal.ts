import "server-only";
import { prisma } from "@/lib/prisma";

export async function getQuestionnaireLinks(userId: string) {
  return prisma.questionnaireLink.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { candidate: { select: { id: true, firstName: true, lastName: true } } },
  });
}
