import "server-only";
import { prisma } from "@/lib/prisma";

export async function closeContactMessage(id: string) {
  await prisma.contactMessage.update({ where: { id }, data: { handledAt: new Date() } });
}
