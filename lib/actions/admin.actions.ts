"use server";
import { z } from "zod";
import { requestIp } from "@/lib/requestIp";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { setUserState } from "@/lib/dal/admin/setUserState.dal";
import { createPasswordReset } from "@/lib/dal/auth/createPasswordReset.dal";
import { createContactMessage } from "@/lib/dal/contact/createContactMessage.dal";
import { closeContactMessage } from "@/lib/dal/contact/closeContactMessage.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";
import { attempt, attemptChange } from "./result";
import type { ActionResult } from "./result";

const stateSchema = z.object({
  userId: z.string().min(1).max(40),
  change: z.union([z.literal("approve"), z.literal("block"), z.literal("unblock")]),
});
const contactSchema = z.object({
  name: z.string().trim().min(2, "איך קוראים לך?").max(80),
  contact: z.string().trim().min(5, "איך לחזור אלייך?").max(120),
  message: z.string().trim().min(5, "ההודעה קצרה מדי").max(2000),
});

export const setUserStateAction = async (input: z.input<typeof stateSchema>): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return { error: "לא מורשה" };

  const validated = stateSchema.safeParse(input);
  if (!validated.success) return { error: "נתונים לא תקינים" };
  return attemptChange(async () => {
    await setUserState(user.id, validated.data.userId, validated.data.change);
    await recordAudit(user.id, `user_${validated.data.change}`, validated.data.userId);
  });
};

export const createResetLinkAction = async (userId: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return { error: "לא מורשה" };
  if (typeof userId !== "string") return { error: "נתונים לא תקינים" };
  return attempt(async () => {
    const token = await createPasswordReset(userId);
    await recordAudit(user.id, "reset_link_created", userId);
    return { token };
  });
};

export const closeContactAction = async (id: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return { error: "לא מורשה" };
  if (typeof id !== "string") return { error: "נתונים לא תקינים" };
  return attemptChange(async () => {
    await closeContactMessage(id);
  });
};

export const contactAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const validated = contactSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) return { error: validated.error.issues[0].message };
  if (!(await consumeRateLimit(`contact:${await requestIp()}`, 5, 60 * 60)))
    return { error: "כבר קיבלנו ממך כמה הודעות. נסי שוב מאוחר יותר" };
  return attempt(async () => {
    await createContactMessage(validated.data);
    return { message: "ההודעה התקבלה. נחזור אלייך בהקדם" };
  });
};
