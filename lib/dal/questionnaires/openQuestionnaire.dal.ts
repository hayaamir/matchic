import "server-only";
import { prisma } from "@/lib/prisma";

export async function openQuestionnaire(token: string) {
  const link = await prisma.questionnaireLink.findUnique({
    where: { token },
    select: {
      submittedAt: true, expiresAt: true,
      user: { select: { name: true, isActive: true } },
    },
  });
  if (!link || !link.user.isActive) return { state: "missing" as const };
  if (link.submittedAt) return { state: "done" as const };
  if (link.expiresAt < new Date()) return { state: "expired" as const };
  return { state: "open" as const, matchmaker: link.user.name ?? "השדכנית" };
}
