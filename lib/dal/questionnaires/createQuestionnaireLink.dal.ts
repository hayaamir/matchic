import "server-only";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export async function createQuestionnaireLink(userId: string, label?: string) {
  return prisma.questionnaireLink.create({
    data: {
      userId,
      label,
      token: randomBytes(24).toString("base64url"),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    select: { id: true, token: true },
  });
}
