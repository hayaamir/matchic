import "server-only";
import { cache } from "react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// The session cookie alone is not enough: a blocked user, or one whose password
// was changed, must lose access right away and not when the cookie expires.
export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true, email: true, firstName: true, lastName: true, name: true, phone: true,
      city: true, bio: true, role: true, approvedAt: true, isActive: true,
      passwordChangedAt: true, createdAt: true,
    },
  });
  if (!user?.isActive) return null;
  if ((user.passwordChangedAt?.getTime() ?? 0) !== (session.user.passwordStamp ?? 0)) return null;
  return user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
