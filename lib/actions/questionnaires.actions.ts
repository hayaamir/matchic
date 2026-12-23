"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { questionnaireFormSchema } from "@/lib/schema";
import { photoFormat } from "@/lib/photoFormat";
import { requestIp } from "@/lib/requestIp";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { createQuestionnaireLink } from "@/lib/dal/questionnaires/createQuestionnaireLink.dal";
import { deleteQuestionnaireLink } from "@/lib/dal/questionnaires/deleteQuestionnaireLink.dal";
import { markQuestionnaireOpened } from "@/lib/dal/questionnaires/markQuestionnaireOpened.dal";
import { submitQuestionnaire } from "@/lib/dal/questionnaires/submitQuestionnaire.dal";
import { toError } from "./result";
import type { ActionResult } from "./result";

const zLabel = z.string().trim().max(80);

export const createQuestionnaireAction = async (label: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = zLabel.safeParse(label);
  if (!validated.success) return { error: "השם ארוך מדי" };
  try {
    const link = await createQuestionnaireLink(user.id, validated.data || undefined);
    revalidatePath("/", "layout");
    return { success: true, id: link.id, token: link.token };
  } catch (e) {
    return toError(e);
  }
};

export const deleteQuestionnaireAction = async (id: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (typeof id !== "string") return { error: "נתונים לא תקינים" };
  try {
    await deleteQuestionnaireLink(user.id, id);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

// Called from the browser and not while rendering: WhatsApp fetches the page for its link preview.
export const markOpenedAction = async (token: string) => {
  if (typeof token !== "string" || token.length > 100) return;
  await markQuestionnaireOpened(token);
};

// Public: the only credential is the one-time token in the link.
export const submitQuestionnaireAction = async (formData: FormData): Promise<ActionResult> => {
  if (!(await consumeRateLimit(`questionnaire:${await requestIp()}`, 20, 60 * 60)))
    return { error: "יותר מדי ניסיונות. נסו שוב בעוד שעה" };

  let answers: unknown;
  try {
    answers = JSON.parse(String(formData.get("answers")));
  } catch {
    return { error: "נתונים לא תקינים" };
  }
  const validated = questionnaireFormSchema.safeParse(answers);
  if (!validated.success) return { error: validated.error.issues[0].message };

  const files = formData.getAll("photo").filter((f) => f instanceof File);
  if (files.length > 3) return { error: "אפשר לצרף עד 3 תמונות" };
  const photos = [];
  for (const file of files) {
    const data = new Uint8Array(await file.arrayBuffer());
    const format = photoFormat(data);
    if (!format) return { error: "אחד הקבצים הוא לא תמונה" };
    photos.push({ data, format });
  }
  try {
    await submitQuestionnaire(String(formData.get("token")), validated.data, photos);
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};
