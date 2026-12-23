import { revalidatePath } from "next/cache";

export type ActionResult =
  | { success: true; id?: string; token?: string; message?: string }
  | { success?: undefined; error: string; fields?: Record<string, string[]> };

const messages: Record<string, string> = {
  NOT_FOUND: "הפריט לא נמצא או שאין לך הרשאה אליו",
  SAME_GENDER: "הצעה היא בין גבר לאישה",
  NOT_ALLOWED: "כהן וגרושה: אי אפשר לפתוח הצעה",
  MATCH_EXISTS: "ההצעה הזאת כבר קיימת",
  REQUEST_EXISTS: "כבר שלחת בקשה כזאת",
  EMAIL_IN_USE: "כתובת האימייל כבר רשומה במערכת",
  WRONG_PASSWORD: "הסיסמה הנוכחית שגויה",
  RESET_INVALID: "הקישור כבר נוצל או שפג תוקפו",
  LINK_CLOSED: "הקישור כבר נוצל או שפג תוקפו",
  TOO_MANY_PHOTOS: "אפשר לשמור עד 6 תמונות",
  SELF: "אי אפשר לשנות את החשבון שלך מכאן",
};

const toError = (e: unknown): ActionResult => {
  const known = e instanceof Error ? messages[e.message] : undefined;
  if (!known) console.error(e);
  return { error: known ?? "משהו השתבש אצלנו. נסי שוב בעוד רגע" };
};

type Done = { id?: string; token?: string; message?: string } | void;

// Runs the body of an action and turns a thrown code into a message for the user.
export const attempt = async (work: () => Promise<Done>): Promise<ActionResult> => {
  try {
    return { success: true, ...(await work()) };
  } catch (e) {
    return toError(e);
  }
};

// The same, for actions that change what the pages show.
export const attemptChange = (work: () => Promise<Done>) =>
  attempt(async () => {
    const done = await work();
    revalidatePath("/", "layout");
    return done;
  });
