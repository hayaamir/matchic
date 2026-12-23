"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isRealDate } from "@/lib/schema";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { createTask } from "@/lib/dal/tasks/createTask.dal";
import { toggleTask } from "@/lib/dal/tasks/toggleTask.dal";
import { deleteTask } from "@/lib/dal/tasks/deleteTask.dal";
import { markAllRead } from "@/lib/dal/notifications/markAllRead.dal";
import { toError } from "./result";
import type { ActionResult } from "./result";

const taskSchema = z.object({
  title: z.string().trim().min(2, "מה צריך לעשות?").max(200),
  due: z
    .string()
    .refine((v) => v === "" || isRealDate(v), "תאריך לא תקין")
    .optional(),
  candidateId: z.string().min(1).max(40).optional(),
  matchId: z.string().min(1).max(40).optional(),
});

export const createTaskAction = async (input: z.input<typeof taskSchema>): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = taskSchema.safeParse(input);
  if (!validated.success) return { error: validated.error.issues[0].message };
  try {
    const { due, ...data } = validated.data;
    // Noon UTC falls on the same calendar day everywhere the product is used.
    await createTask(user.id, { ...data, dueAt: due ? new Date(`${due}T12:00:00Z`) : undefined });
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const toggleTaskAction = async (id: string, done: boolean): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (typeof id !== "string" || typeof done !== "boolean") return { error: "נתונים לא תקינים" };
  try {
    await toggleTask(user.id, id, done);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const deleteTaskAction = async (id: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (typeof id !== "string") return { error: "נתונים לא תקינים" };
  try {
    await deleteTask(user.id, id);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const markAllReadAction = async (): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  try {
    await markAllRead(user.id);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};
