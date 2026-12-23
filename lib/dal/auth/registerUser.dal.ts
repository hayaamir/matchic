import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { findUserByEmail } from "@/lib/dal/auth/findUserByEmail.dal";

export async function registerUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  city?: string;
}) {
  if (await findUserByEmail(data.email)) throw new Error("EMAIL_IN_USE");

  const user = await prisma.user.create({
    data: {
      ...data,
      email: data.email.trim().toLowerCase(),
      password: await bcrypt.hash(data.password, 12),
      name: `${data.firstName} ${data.lastName}`,
    },
  });

  const admins = await prisma.user.findMany({
    where: { role: "admin", isActive: true },
    select: { id: true },
  });
  await prisma.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.id,
      title: `${data.firstName} ${data.lastName} נרשמה ומחכה לאישור`,
      href: "/admin",
    })),
  });
  return user;
}
