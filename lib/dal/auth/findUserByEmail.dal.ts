import "server-only";
import { prisma } from "@/lib/prisma";

export async function findUserByEmail(email: string) {
  return prisma.user.findFirst({
    where: { email: { equals: email.trim(), mode: "insensitive" } },
    select: {
      id: true, email: true, password: true, name: true, firstName: true, lastName: true,
      isActive: true, passwordChangedAt: true,
    },
  });
}
