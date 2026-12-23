import "server-only";
import { prisma } from "@/lib/prisma";
import { ageFrom } from "@/lib/schema";
import type { MatchStage } from "@/lib/schema";

const ageGroups = [
  { label: "18-21", min: 18, max: 21 },
  { label: "22-24", min: 22, max: 24 },
  { label: "25-27", min: 25, max: 27 },
  { label: "28-31", min: 28, max: 31 },
  { label: "32+", min: 32, max: 200 },
];

export async function getDashboard(userId: string) {
  const mine = { OR: [{ userAId: userId }, { userBId: userId }] };
  const [candidates, matches, declined] = await Promise.all([
    prisma.candidate.findMany({
      where: { userCandidates: { some: { userId } } },
      select: { status: true, gender: true, dateOfBirth: true, createdAt: true, needsReview: true },
    }),
    prisma.match.findMany({
      where: mine,
      select: { stage: true, createdAt: true, closedAt: true, events: { where: { kind: "stage" }, select: { text: true } } },
    }),
    prisma.match.groupBy({
      by: ["closeReason"],
      where: { ...mine, stage: "declined", closeReason: { not: null } },
      _count: true,
    }),
  ]);

  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1);
    const within = (d: Date) => d >= start && d < end;
    return {
      label: start.toLocaleDateString("he-IL", { month: "short" }),
      candidates: candidates.filter((c) => within(c.createdAt)).length,
      matches: matches.filter((m) => within(m.createdAt)).length,
    };
  });

  // How far proposals got, counting every stage a proposal passed on the way.
  const order: MatchStage[] = ["idea", "offered", "inquiries", "dating", "engaged"];
  const furthest = matches.map((m) =>
    Math.max(0, ...m.events.map((e) => order.indexOf(e.text as MatchStage)))
  );
  const ages = candidates.map((c) => ageFrom(c.dateOfBirth) ?? -1);

  return {
    total: candidates.length,
    needsReview: candidates.filter((c) => c.needsReview).length,
    women: candidates.filter((c) => c.gender === "female").length,
    men: candidates.filter((c) => c.gender === "male").length,
    waiting: candidates.filter((c) => c.status === "active").length,
    openMatches: matches.filter((m) => m.stage !== "engaged" && m.stage !== "declined").length,
    engagedThisYear: matches.filter(
      (m) => m.stage === "engaged" && m.closedAt?.getFullYear() === now.getFullYear()
    ).length,
    statuses: (["active", "in_inquiry", "in_date", "found_match", "on_hold"] as const).map(
      (status) => ({ status, count: candidates.filter((c) => c.status === status).length })
    ),
    ages: ageGroups.map((g) => ({
      label: g.label,
      count: ages.filter((a) => a >= g.min && a <= g.max).length,
    })),
    funnel: order.map((stage, i) => ({ stage, count: furthest.filter((f) => f >= i).length })),
    months,
    declineReasons: declined
      .map((d) => ({ reason: d.closeReason!, count: d._count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
  };
}
