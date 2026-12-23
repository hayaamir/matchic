import type { CandidateStatus, Gender, MatchStage } from "@/lib/schema";

export type Option = { value: string; label: string };

export const genderOptions: Option[] = [
  { value: "female", label: "אישה" },
  { value: "male", label: "גבר" },
];
export const sectorOptions: Option[] = [
  { value: "chabad", label: 'חב"ד' },
  { value: "national_religious", label: "דתי לאומי" },
  { value: "lithuanian", label: "ליטאי" },
  { value: "hasidic", label: "חסידי" },
  { value: "sephardi", label: "ספרדי" },
  { value: "haredi", label: "חרדי" },
  { value: "other", label: "אחר" },
];
export const styleOptions: Option[] = [
  { value: "very_hasidic", label: "חסידי מאוד" },
  { value: "hasidic", label: "חסידי" },
  { value: "balanced", label: "חסידי ופתוח" },
  { value: "open", label: "פתוח" },
  { value: "newly_religious", label: "בתהליך התקרבות" },
];
export const shlichutOptions: Option[] = [
  { value: "yes", label: "רוצה שליחות" },
  { value: "open", label: "פתוח/ה לזה" },
  { value: "no", label: "לא מתאים" },
];
export const maritalOptions: Option[] = [
  { value: "single", label: "רווק/ה" },
  { value: "divorced", label: "גרוש/ה" },
  { value: "widowed", label: "אלמן/ה" },
];
export const regionOptions: Option[] = [
  { value: "north", label: "צפון" },
  { value: "haifa", label: "חיפה והקריות" },
  { value: "sharon", label: "שרון" },
  { value: "center", label: "מרכז" },
  { value: "jerusalem", label: "ירושלים" },
  { value: "south", label: "דרום" },
  { value: "judea_samaria", label: "יהודה ושומרון" },
  { value: "abroad", label: 'חו"ל' },
];
export const statusOptions: (Option & { value: CandidateStatus })[] = [
  { value: "active", label: "בהמתנה להצעה" },
  { value: "in_inquiry", label: "בבירורים" },
  { value: "in_date", label: "בפגישות" },
  { value: "found_match", label: "שידוך נסגר" },
  { value: "on_hold", label: "בהפסקה" },
];
export const stageOptions: (Option & { value: MatchStage })[] = [
  { value: "idea", label: "רעיון" },
  { value: "offered", label: "הוצע" },
  { value: "inquiries", label: "בבירורים" },
  { value: "dating", label: "בפגישות" },
  { value: "engaged", label: "מאורסים" },
  { value: "declined", label: "ירד מהפרק" },
];

export const labelOf = (options: Option[], value?: string | null) =>
  options.find((o) => o.value === value)?.label ?? "";

export const labelsOf = (options: Option[], values: string[]) =>
  values.map((v) => labelOf(options, v)).filter(Boolean).join(", ");

const maritalByGender: Record<string, [string, string]> = {
  single: ["רווק", "רווקה"],
  divorced: ["גרוש", "גרושה"],
  widowed: ["אלמן", "אלמנה"],
};

export const maritalLabel = (value: string | null | undefined, gender: Gender) =>
  value ? maritalByGender[value]?.[gender === "male" ? 0 : 1] ?? "" : "";
