import "server-only";
import { prisma } from "@/lib/prisma";

export async function createContactMessage(data: {
  name: string;
  contact: string;
  message: string;
}) {
  await prisma.contactMessage.create({ data });
}
