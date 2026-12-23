import "server-only";
import { prisma } from "@/lib/prisma";

export async function deleteQuestionnaireLink(userId: string, id: string) {
  const removed = await prisma.questionnaireLink.deleteMany({ where: { id, userId } });
  if (removed.count === 0) throw new Error("NOT_FOUND");
}
