import "server-only";
import { prisma } from "@/lib/prisma";

export async function notifyUser(userId: string, title: string, href: string) {
  await prisma.notification.create({ data: { userId, title, href } });
}
