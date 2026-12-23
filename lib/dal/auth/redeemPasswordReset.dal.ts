import "server-only";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function redeemPasswordReset(token: string, password: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const hashed = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordReset.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (claimed.count !== 1) throw new Error("RESET_INVALID");
    const reset = await tx.passwordReset.findUniqueOrThrow({ where: { tokenHash } });
    await tx.user.update({
      where: { id: reset.userId },
      data: { password: hashed, passwordChangedAt: new Date() },
    });
  });
}
