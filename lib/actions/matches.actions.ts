"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zMatchStage } from "@/lib/schema";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { createMatch } from "@/lib/dal/matches/createMatch.dal";
import { moveMatch } from "@/lib/dal/matches/moveMatch.dal";
import { addMatchNote } from "@/lib/dal/matches/addMatchNote.dal";
import { deleteMatch } from "@/lib/dal/matches/deleteMatch.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";
import { toError } from "./result";
import type { ActionResult } from "./result";

const zId = z.string().min(1).max(40);
const pairSchema = z.object({ firstId: zId, secondId: zId });
const moveSchema = z.object({
  id: zId,
  stage: zMatchStage,
  closeReason: z.string().trim().max(200).optional(),
});
const noteSchema = z.object({ id: zId, text: z.string().trim().min(1, "ההערה ריקה").max(2000) });

export const createMatchAction = async (firstId: string, secondId: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = pairSchema.safeParse({ firstId, secondId });
  if (!validated.success) return { error: "נתונים לא תקינים" };
  try {
    const match = await createMatch(user.id, firstId, secondId);
    await recordAudit(user.id, "match_created", match.id);
    revalidatePath("/", "layout");
    return { success: true, id: match.id };
  } catch (e) {
    return toError(e);
  }
};

export const moveMatchAction = async (input: z.input<typeof moveSchema>): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = moveSchema.safeParse(input);
  if (!validated.success) return { error: "נתונים לא תקינים" };
  try {
    const { id, stage, closeReason } = validated.data;
    await moveMatch(user.id, id, stage, closeReason);
    await recordAudit(user.id, `match_${stage}`, id);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const addMatchNoteAction = async (id: string, text: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = noteSchema.safeParse({ id, text });
  if (!validated.success) return { error: validated.error.issues[0].message };
  try {
    await addMatchNote(user.id, validated.data.id, validated.data.text);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const deleteMatchAction = async (id: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!zId.safeParse(id).success) return { error: "נתונים לא תקינים" };
  try {
    await deleteMatch(user.id, id);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};
