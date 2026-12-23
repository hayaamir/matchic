import "server-only";
import { prisma } from "@/lib/prisma";

export async function markQuestionnaireOpened(token: string) {
  await prisma.questionnaireLink.updateMany({
    where: { token, openedAt: null, submittedAt: null },
    data: { openedAt: new Date() },
  });
}
