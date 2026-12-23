"use server";
import { z } from "zod";
import { candidateFormSchema, zCandidateStatus } from "@/lib/schema";
import { photoFormat } from "@/lib/photoFormat";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { createCandidate } from "@/lib/dal/candidates/createCandidate.dal";
import { updateCandidate } from "@/lib/dal/candidates/updateCandidate.dal";
import { patchCandidate } from "@/lib/dal/candidates/patchCandidate.dal";
import { deleteCandidate } from "@/lib/dal/candidates/deleteCandidate.dal";
import { findDuplicateCandidate } from "@/lib/dal/candidates/findDuplicateCandidate.dal";
import { addPhoto } from "@/lib/dal/photos/addPhoto.dal";
import { deletePhoto } from "@/lib/dal/photos/deletePhoto.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";
import { attemptChange } from "./result";
import type { ActionResult } from "./result";

const idSchema = z.string().min(1).max(40);
const patchSchema = z.object({
  status: zCandidateStatus.optional(),
  privateNotes: z.string().trim().max(5000).nullable().optional(),
  networkVisible: z.boolean().optional(),
  needsReview: z.boolean().optional(),
});

export const saveCandidateAction = async (id: string | null, input: unknown): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = candidateFormSchema.safeParse(input);
  if (!validated.success) return { error: validated.error.issues[0].message };
  if (!(await consumeRateLimit(`save:${user.id}`, 400, 24 * 60 * 60)))
    return { error: "הגעת למכסת השמירות להיום" };
  return attemptChange(async () => {
    const saved = id
      ? await updateCandidate(user.id, id, validated.data)
      : await createCandidate(user.id, validated.data);
    await recordAudit(user.id, id ? "candidate_updated" : "candidate_created", saved.id);
    return { id: saved.id };
  });
};

export const checkDuplicateAction = async (phone: string, exceptId?: string) => {
  const user = await getCurrentUser();
  if (!user || typeof phone !== "string" || phone.length > 30) return null;
  return findDuplicateCandidate(user.id, phone, exceptId);
};

export const patchCandidateAction = async (id: string, input: unknown): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = patchSchema.safeParse(input);
  if (!validated.success || !idSchema.safeParse(id).success) return { error: "נתונים לא תקינים" };
  return attemptChange(async () => {
    await patchCandidate(user.id, id, validated.data);
    await recordAudit(user.id, "candidate_updated", id);
  });
};

export const deleteCandidateAction = async (id: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!idSchema.safeParse(id).success) return { error: "נתונים לא תקינים" };
  return attemptChange(async () => {
    await deleteCandidate(user.id, id);
    await recordAudit(user.id, "candidate_deleted", id);
  });
};

export const addPhotoAction = async (candidateId: string, formData: FormData): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const file = formData.get("photo");
  if (!idSchema.safeParse(candidateId).success || !(file instanceof File) || file.size > 3_000_000)
    return { error: "אפשר להעלות תמונה עד 3MB" };
  if (!(await consumeRateLimit(`photo:${user.id}`, 200, 24 * 60 * 60)))
    return { error: "הגעת למכסת התמונות להיום" };
  const data = new Uint8Array(await file.arrayBuffer());
  const format = photoFormat(data);
  if (!format) return { error: "הקובץ הוא לא תמונה מסוג JPG, PNG או WEBP" };
  return attemptChange(async () => {
    const photo = await addPhoto(user.id, candidateId, { data, format });
    return { id: photo.id };
  });
};

export const deletePhotoAction = async (photoId: string): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!idSchema.safeParse(photoId).success) return { error: "נתונים לא תקינים" };
  return attemptChange(async () => {
    await deletePhoto(user.id, photoId);
  });
};
