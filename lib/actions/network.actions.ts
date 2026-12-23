"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { createShareRequest } from "@/lib/dal/network/createShareRequest.dal";
import { answerShareRequest } from "@/lib/dal/network/answerShareRequest.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";
import { toError } from "./result";
import type { ActionResult } from "./result";

const requestSchema = z.object({
  candidateId: z.string().min(1).max(40),
  onBehalfOfId: z.string().min(1).max(40),
  message: z.string().trim().max(500).optional().transform((v) => v || undefined),
});

export const requestShareAction = async (input: z.input<typeof requestSchema>): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!user.approvedAt) return { error: "רשת השדכניות נפתחת אחרי אישור החשבון" };

  const validated = requestSchema.safeParse(input);
  if (!validated.success) return { error: "נתונים לא תקינים" };
  if (!(await consumeRateLimit(`share:${user.id}`, 40, 24 * 60 * 60)))
    return { error: "הגעת למכסת הבקשות להיום" };
  try {
    await createShareRequest(user.id, validated.data);
    await recordAudit(user.id, "share_requested", validated.data.candidateId);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const answerShareAction = async (id: string, approve: boolean): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (typeof id !== "string" || typeof approve !== "boolean") return { error: "נתונים לא תקינים" };
  try {
    const matchId = await answerShareRequest(user.id, id, approve);
    await recordAudit(user.id, approve ? "share_approved" : "share_declined", id);
    revalidatePath("/", "layout");
    return { success: true, id: matchId ?? undefined };
  } catch (e) {
    return toError(e);
  }
};
