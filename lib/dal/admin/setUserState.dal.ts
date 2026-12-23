import "server-only";
import { prisma } from "@/lib/prisma";

export async function setUserState(
  adminId: string,
  userId: string,
  change: "approve" | "block" | "unblock"
) {
  if (adminId === userId) throw new Error("SELF");
  await prisma.user.update({
    where: { id: userId },
    data: change === "approve" ? { approvedAt: new Date() } : { isActive: change === "unblock" },
  });
  if (change === "approve")
    await prisma.notification.create({
      data: { userId, title: "החשבון אושר. רשת השדכניות פתוחה בפנייך", href: "/network" },
    });
}
