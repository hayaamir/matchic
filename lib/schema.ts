import { z } from "zod";

export const zGender = z.union([z.literal("male"), z.literal("female")]);

export const zSector = z.union([
  z.literal("chabad"),
  z.literal("national_religious"),
  z.literal("lithuanian"),
  z.literal("hasidic"),
  z.literal("sephardi"),
  z.literal("haredi"),
  z.literal("other"),
]);

export const zCandidateStatus = z.union([
  z.literal("active"),
  z.literal("in_inquiry"),
  z.literal("in_date"),
  z.literal("found_match"),
  z.literal("on_hold"),
]);

export const zMatchStage = z.union([
  z.literal("idea"),
  z.literal("offered"),
  z.literal("inquiries"),
  z.literal("dating"),
  z.literal("engaged"),
  z.literal("declined"),
]);

export const zMarital = z.union([
  z.literal("single"),
  z.literal("divorced"),
  z.literal("widowed"),
]);

export const zRegion = z.union([
  z.literal("north"),
  z.literal("haifa"),
  z.literal("sharon"),
  z.literal("center"),
  z.literal("jerusalem"),
  z.literal("south"),
  z.literal("judea_samaria"),
  z.literal("abroad"),
]);

export const zStyle = z.union([
  z.literal("very_hasidic"),
  z.literal("hasidic"),
  z.literal("balanced"),
  z.literal("open"),
  z.literal("newly_religious"),
]);

export const zShlichut = z.union([
  z.literal("yes"),
  z.literal("open"),
  z.literal("no"),
]);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `עד ${max} תווים`)
    .optional()
    .transform((v) => v || undefined);

const optionalInt = (min: number, max: number, message: string) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number({ message }).int(message).min(min, message).max(max, message).optional()
  );

const optionalChoice = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" || v === null ? undefined : v), schema.optional());

export const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const ageFrom = (dateOfBirth: string | null | undefined, now = new Date()) => {
  if (!dateOfBirth || !isRealDate(dateOfBirth)) return null;
  const [y, m, d] = dateOfBirth.split("-").map(Number);
  const beforeBirthday =
    now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
  return now.getFullYear() - y - (beforeBirthday ? 1 : 0);
};

export const zReference = z.object({
  name: z.string().trim().min(2, "שם איש הקשר חסר").max(80),
  phone: optionalText(30),
  relation: optionalText(80),
});

// Everything a candidate can tell about themselves. The public questionnaire accepts only this.
export const zCandidateProfile = z.object({
  firstName: z.string().trim().min(2, "שם פרטי: לפחות 2 אותיות").max(50),
  lastName: z.string().trim().min(2, "שם משפחה: לפחות 2 אותיות").max(50),
  gender: z.union([z.literal("male"), z.literal("female")], { message: "צריך לבחור" }),
  dateOfBirth: z
    .string()
    .refine(isRealDate, "תאריך לידה לא תקין")
    .refine((v) => {
      const age = ageFrom(v);
      return age !== null && age >= 18 && age <= 99;
    }, "המערכת מיועדת לגילאי 18 ומעלה"),
  phone: z
    .string()
    .trim()
    .regex(/^[\d\s\-+()]{9,20}$/, "מספר טלפון לא תקין"),
  email: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.string().trim().email("כתובת אימייל לא תקינה").optional()
  ),
  city: optionalText(60),
  region: optionalChoice(zRegion),
  sector: zSector.default("chabad"),
  style: optionalChoice(zStyle),
  shlichut: optionalChoice(zShlichut),
  heightCm: optionalInt(120, 220, "גובה בסנטימטרים, בין 120 ל-220"),
  maritalStatus: optionalChoice(zMarital),
  childrenCount: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? 0 : Number(v)),
    z.number({ message: "מספר לא תקין" }).int().min(0).max(20)
  ),
  isCohen: z.boolean().default(false),
  ethnicity: optionalText(60),
  languages: optionalText(120),
  education: optionalText(200),
  occupation: optionalText(200),
  about: optionalText(3000),
  fatherName: optionalText(80),
  fatherOccupation: optionalText(120),
  motherName: optionalText(80),
  motherOccupation: optionalText(120),
  siblings: optionalText(300),
  prefAgeMin: optionalInt(18, 99, "גיל בין 18 ל-99"),
  prefAgeMax: optionalInt(18, 99, "גיל בין 18 ל-99"),
  prefHeightMin: optionalInt(120, 220, "גובה בסנטימטרים"),
  prefHeightMax: optionalInt(120, 220, "גובה בסנטימטרים"),
  prefRegions: z.array(zRegion).default([]),
  prefMarital: z.array(zMarital).default([]),
  prefStyles: z.array(zStyle).default([]),
  prefSectors: z.array(zSector).default([]),
  prefShlichut: optionalChoice(zShlichut),
  lookingFor: optionalText(3000),
  references: z.array(zReference).max(6).default([]),
});

// Fields only the matchmaker can set.
export const zCandidateInternal = z.object({
  status: zCandidateStatus.default("active"),
  privateNotes: optionalText(5000),
  tags: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
  networkVisible: z.boolean().default(false),
});

const inOrder = (min: unknown, max: unknown) =>
  typeof min !== "number" || typeof max !== "number" || min <= max;
type Ranges = Partial<Record<"prefAgeMin" | "prefAgeMax" | "prefHeightMin" | "prefHeightMax", number>>;

// `when` makes these run even while other fields are still empty, as in a step by step form.
const ageOrder = {
  path: ["prefAgeMax"],
  message: "הגיל העליון נמוך מהתחתון",
  when: () => true,
};
const heightOrder = {
  path: ["prefHeightMax"],
  message: "הגובה העליון נמוך מהתחתון",
  when: () => true,
};
const agesInOrder = (d: Ranges) => inOrder(d.prefAgeMin, d.prefAgeMax);
const heightsInOrder = (d: Ranges) => inOrder(d.prefHeightMin, d.prefHeightMax);

export const candidateFormSchema = zCandidateProfile
  .extend(zCandidateInternal.shape)
  .refine(agesInOrder, ageOrder)
  .refine(heightsInOrder, heightOrder);

export const questionnaireFormSchema = zCandidateProfile
  .extend({
    consent: z.literal(true, { message: "בלי אישור אי אפשר לשלוח" }),
  })
  .refine(agesInOrder, ageOrder)
  .refine(heightsInOrder, heightOrder);

export const zPassword = z
  .string()
  .min(10, "סיסמה של לפחות 10 תווים")
  .max(72, "סיסמה ארוכה מדי");

export type CandidateProfile = z.infer<typeof zCandidateProfile>;
export type CandidateFormData = z.infer<typeof candidateFormSchema>;
export type CandidateFormInput = z.input<typeof candidateFormSchema>;
export type QuestionnaireData = z.infer<typeof questionnaireFormSchema>;
export type CandidateStatus = z.infer<typeof zCandidateStatus>;
export type MatchStage = z.infer<typeof zMatchStage>;
export type Gender = z.infer<typeof zGender>;
