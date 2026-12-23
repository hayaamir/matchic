import "server-only";
import { prisma } from "@/lib/prisma";
import { ownsCandidate } from "@/lib/dal/candidates/ownsCandidate.dal";

export type CandidateAccess = "owner" | "full" | "preview" | null;

// Decides who may see a candidate (visiblePhoto.ts has the same rule as a query):
// owner   - the matchmaker who manages the card
// full    - another matchmaker, after the owner approved her request
// preview - the owner of the other side, looking at who the request is for
export async function getCandidateAccess(
  userId: string,
  candidateId: string
): Promise<CandidateAccess> {
  if (await ownsCandidate(userId, candidateId)) return "owner";

  const requests = await prisma.shareRequest.findMany({
    where: {
      OR: [
        { requesterId: userId, candidateId, status: "approved" },
        { ownerId: userId, onBehalfOfId: candidateId, status: { in: ["pending", "approved"] } },
      ],
    },
    select: { status: true },
  });
  if (requests.some((r) => r.status === "approved")) return "full";
  return requests.length > 0 ? "preview" : null;
}
