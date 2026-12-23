import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function deleteAccount(userId: string, password: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.password || !(await bcrypt.compare(password, user.password)))
    throw new Error("WRONG_PASSWORD");
  await prisma.$transaction([
    // Candidates nobody else holds are personal data with no owner left: remove them too.
    prisma.candidate.deleteMany({
      where: { userCandidates: { some: { userId }, every: { userId } } },
    }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
}
