import "server-only";
import { prisma } from "@/lib/prisma";
import type { MatchStage } from "@/lib/schema";
import { labelOf, stageOptions } from "@/lib/labels";
import type { CandidateStatus } from "@/lib/schema";

const statusFor = (stages: string[]): CandidateStatus => {
  if (stages.includes("engaged")) return "found_match";
  if (stages.includes("dating")) return "in_date";
  if (stages.includes("inquiries")) return "in_inquiry";
  return "active";
};

export async function moveMatch(
  userId: string,
  id: string,
  stage: MatchStage,
  closeReason?: string
) {
  await prisma.$transaction(async (tx) => {
    const match = await tx.match.findFirst({
      where: { id, OR: [{ userAId: userId }, { userBId: userId }] },
      include: { candidateA: true, candidateB: true },
    });
    if (!match) throw new Error("NOT_FOUND");
    if (match.stage === stage) return;

    const closed = stage === "engaged" || stage === "declined";
    await tx.match.update({
      where: { id },
      data: {
        stage,
        status: stage === "engaged" ? "matched" : stage === "declined" ? "not_match" : "active",
        closedAt: closed ? new Date() : null,
        closeReason: stage === "declined" ? closeReason ?? null : null,
        events: { create: { userId, kind: "stage", text: stage } },
      },
    });

    // A candidate's status follows the most advanced of their proposals.
    for (const candidate of [match.candidateA, match.candidateB]) {
      const live = await tx.match.findMany({
        where: { OR: [{ candidateAId: candidate.id }, { candidateBId: candidate.id }] },
        select: { stage: true },
      });
      const next = statusFor(live.map((m) => m.stage));
      // A pause was the matchmaker's own decision. Only real progress ends it.
      if (candidate.status === "on_hold" && next === "active") continue;
      if (candidate.status !== next)
        await tx.candidate.update({ where: { id: candidate.id }, data: { status: next } });
    }

    const partner = match.userAId === userId ? match.userBId : match.userAId;
    if (partner !== userId)
      await tx.notification.create({
        data: {
          userId: partner,
          title: `${match.candidateA.firstName} ו${match.candidateB.firstName}: ${labelOf(stageOptions, stage)}`,
          href: `/matches/${id}`,
        },
      });
  });
}
