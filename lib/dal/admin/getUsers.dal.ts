import "server-only";
import { prisma } from "@/lib/prisma";

export async function getUsers() {
  return prisma.user.findMany({
    orderBy: [{ approvedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }],
    select: {
      id: true, name: true, email: true, phone: true, city: true, role: true, isActive: true,
      approvedAt: true, createdAt: true, _count: { select: { userCandidates: true } },
    },
  });
}
