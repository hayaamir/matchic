import "server-only";
import { prisma } from "@/lib/prisma";
import type { QuestionnaireData } from "@/lib/schema";
import { candidateRow } from "@/lib/dal/candidates/candidateRow";

export async function submitQuestionnaire(
  token: string,
  { consent: _consent, ...data }: QuestionnaireData,
  photos: { data: Uint8Array<ArrayBuffer>; format: string }[]
) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const claimed = await tx.questionnaireLink.updateMany({
      where: { token, submittedAt: null, expiresAt: { gt: now }, user: { isActive: true } },
      data: { submittedAt: now },
    });
    if (claimed.count === 0) throw new Error("LINK_CLOSED");

    const link = await tx.questionnaireLink.findUniqueOrThrow({ where: { token } });
    const candidate = await tx.candidate.create({
      data: {
        ...candidateRow(data),
        source: "questionnaire",
        needsReview: true,
        consentAt: now,
        references: { create: data.references },
        candidateImages: { create: photos },
        userCandidates: { create: { userId: link.userId } },
      },
      select: { id: true },
    });
    await tx.questionnaireLink.update({
      where: { id: link.id },
      data: { candidateId: candidate.id },
    });
    await tx.notification.create({
      data: {
        userId: link.userId,
        title: `${data.firstName} ${data.lastName} מילא/ה שאלון`,
        href: `/candidates/${candidate.id}`,
      },
    });
  });
}
