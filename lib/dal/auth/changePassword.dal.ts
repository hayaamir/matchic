import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function changePassword(userId: string, current: string, next: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.password || !(await bcrypt.compare(current, user.password)))
    throw new Error("WRONG_PASSWORD");
  await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(next, 12), passwordChangedAt: new Date() },
  });
}
