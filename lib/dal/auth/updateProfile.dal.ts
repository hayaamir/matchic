import "server-only";
import { prisma } from "@/lib/prisma";

export async function updateProfile(
  userId: string,
  data: { firstName: string; lastName: string; phone: string; city?: string; bio?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      city: data.city ?? null,
      bio: data.bio ?? null,
      name: `${data.firstName} ${data.lastName}`,
    },
  });
}
