"use server";
import { timingSafeEqual } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { zPassword } from "@/lib/schema";
import { requestIp } from "@/lib/requestIp";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { registerUser } from "@/lib/dal/auth/registerUser.dal";
import { changePassword } from "@/lib/dal/auth/changePassword.dal";
import { redeemPasswordReset } from "@/lib/dal/auth/redeemPasswordReset.dal";
import { updateProfile } from "@/lib/dal/auth/updateProfile.dal";
import { deleteAccount } from "@/lib/dal/auth/deleteAccount.dal";
import { claimAdmin } from "@/lib/dal/auth/claimAdmin.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";
import { toError } from "./result";
import type { ActionResult } from "./result";

const profileShape = {
  firstName: z.string().trim().min(2, "שם פרטי: לפחות 2 אותיות").max(50),
  lastName: z.string().trim().min(2, "שם משפחה: לפחות 2 אותיות").max(50),
  phone: z.string().trim().regex(/^[\d\s\-+()]{9,20}$/, "מספר טלפון לא תקין"),
  city: z.string().trim().max(60).optional().transform((v) => v || undefined),
};

const registerSchema = z.object({
  ...profileShape,
  email: z.string().trim().email("כתובת אימייל לא תקינה").max(200),
  password: zPassword,
  terms: z.literal("on", { message: "צריך לאשר את מדיניות הפרטיות" }),
});
const profileSchema = z.object({
  ...profileShape,
  bio: z.string().trim().max(600).optional().transform((v) => v || undefined),
});
const passwordSchema = z.object({ current: z.string().min(1, "חסרה הסיסמה הנוכחית"), next: zPassword });
const resetSchema = z.object({ token: z.string().min(20).max(100), password: zPassword });

const invalid = (error: z.ZodError): ActionResult => ({
  error: error.issues[0].message,
  fields: z.flattenError(error).fieldErrors as Record<string, string[]>,
});

export const registerAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const validated = registerSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) return invalid(validated.error);
  if (!(await consumeRateLimit(`register:${await requestIp()}`, 6, 60 * 60)))
    return { error: "יותר מדי ניסיונות. נסי שוב בעוד שעה" };

  try {
    const { terms: _terms, ...data } = validated.data;
    await registerUser(data);
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const updateProfileAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = profileSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) return invalid(validated.error);
  try {
    await updateProfile(user.id, validated.data);
    revalidatePath("/", "layout");
    return { success: true, message: "הפרטים נשמרו" };
  } catch (e) {
    return toError(e);
  }
};

export const changePasswordAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };

  const validated = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) return invalid(validated.error);
  if (!(await consumeRateLimit(`password:${user.id}`, 8, 15 * 60)))
    return { error: "יותר מדי ניסיונות. נסי שוב בעוד רבע שעה" };
  try {
    await changePassword(user.id, validated.data.current, validated.data.next);
    await recordAudit(user.id, "password_changed");
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const resetPasswordAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const validated = resetSchema.safeParse(Object.fromEntries(formData));
  if (!validated.success) return invalid(validated.error);
  if (!(await consumeRateLimit(`reset:${await requestIp()}`, 10, 60 * 60)))
    return { error: "יותר מדי ניסיונות. נסי שוב בעוד שעה" };
  try {
    await redeemPasswordReset(validated.data.token, validated.data.password);
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const deleteAccountAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!(await consumeRateLimit(`password:${user.id}`, 8, 15 * 60)))
    return { error: "יותר מדי ניסיונות. נסי שוב בעוד רבע שעה" };
  try {
    await deleteAccount(user.id, String(formData.get("password") ?? ""));
    return { success: true };
  } catch (e) {
    return toError(e);
  }
};

export const claimAdminAction = async (_prev: unknown, formData: FormData): Promise<ActionResult> => {
  const user = await getCurrentUser();
  if (!user) return { error: "לא מורשה" };
  if (!(await consumeRateLimit(`admin-code:${user.id}`, 5, 60 * 60)))
    return { error: "יותר מדי ניסיונות. נסי שוב בעוד שעה" };

  const expected = Buffer.from(process.env.ADMIN_SETUP_CODE ?? "");
  const given = Buffer.from(String(formData.get("code") ?? "").trim());
  if (expected.length < 12 || expected.length !== given.length || !timingSafeEqual(expected, given))
    return { error: "הקוד לא נכון" };
  try {
    await claimAdmin(user.id);
    await recordAudit(user.id, "admin_claimed");
    revalidatePath("/", "layout");
    return { success: true, message: "החשבון הוגדר כמנהלת" };
  } catch (e) {
    return toError(e);
  }
};
