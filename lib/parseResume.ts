import { labelOf, maritalOptions, regionOptions, sectorOptions } from "@/lib/labels";
import type { Gender } from "@/lib/schema";

type Parsed = {
  firstName?: string; lastName?: string; gender?: Gender; dateOfBirth?: string; phone?: string;
  email?: string; city?: string; region?: string; sector?: string; heightCm?: number;
  maritalStatus?: string; ethnicity?: string; languages?: string; education?: string;
  occupation?: string; about?: string; lookingFor?: string; fatherName?: string;
  motherName?: string; siblings?: string; prefAgeMin?: number; prefAgeMax?: number;
};

// Labels people really write in the cards that go around on WhatsApp.
const lineLabels: [keyof Parsed, RegExp][] = [
  ["firstName", /^שם פרטי$/],
  ["lastName", /^(שם )?משפחה$/],
  ["city", /^(עיר|מקום מגורים|מגורים|גר ב|גרה ב|כתובת|איזור מגורים|אזור מגורים)$/],
  ["ethnicity", /^(עדה|מוצא)$/],
  ["languages", /^שפות$/],
  ["education", /^(לימודים|השכלה|ישיבה|סמינר|מוסדות לימוד|מקום לימודים)$/],
  ["occupation", /^(עיסוק|מקצוע|עבודה|תעסוקה|עוסק ב|עוסקת ב)$/],
  ["about", /^(על עצמי|עליי|עלי|קצת עלי|קצת עליי|תיאור|אופי|תכונות)$/],
  ["lookingFor", /^(מה מחפש|מה מחפשת|מחפש|מחפשת|מה אני מחפש|מה אני מחפשת|דרישות)$/],
  ["fatherName", /^(שם האב|אבא|אב)$/],
  ["motherName", /^(שם האם|אמא|אם)$/],
  ["siblings", /^(אחים|אחים ואחיות|משפחה - אחים)$/],
];

const optionIn = (text: string, options: { value: string; label: string }[]) =>
  options.find((o) => o.label.split("/")[0].length > 2 && text.includes(o.label.split("/")[0]))?.value;

export const parseResume = (text: string): Parsed => {
  const result: Parsed = {};
  const lines = text.split(/\r?\n/).map((l) => l.replace(/[*_~•▪️🔹]/gu, "").trim());
  let open: "about" | "lookingFor" | null = null;

  for (const line of lines) {
    const match = line.match(/^([^:：]{2,24})\s*[:：]\s*(.*)$/);
    const label = match?.[1].replace(/\/[הת]/g, "").trim() ?? "";
    const value = match?.[2].trim() ?? "";
    if (!match) {
      // Free text usually runs over several lines, until the next label.
      if (open && line) result[open] = [result[open], line].filter(Boolean).join("\n");
      continue;
    }
    open = null;
    const known = lineLabels.find(([, pattern]) => pattern.test(label))?.[0];
    if (known === "about" || known === "lookingFor") open = known;
    if (known && value) Object.assign(result, { [known]: value });

    if (/^(שם|שם מלא)$/.test(label) && value) {
      const [first, ...rest] = value.split(/\s+/);
      result.firstName ??= first;
      if (rest.length) result.lastName ??= rest.join(" ");
    } else if (/^גובה$/.test(label)) {
      const height = Number(value.match(/\d+(?:\.\d+)?/)?.[0]);
      const cm = height < 3 ? Math.round(height * 100) : height;
      if (cm >= 120 && cm <= 220) result.heightCm = cm;
    } else if (/^(מצב משפחתי|סטטוס)$/.test(label)) {
      result.maritalStatus = optionIn(value, maritalOptions);
      if (/רווקה|גרושה|אלמנה/.test(value)) result.gender ??= "female";
      else if (/רווק|גרוש|אלמן/.test(value)) result.gender ??= "male";
    } else if (/^(מין|אני)$/.test(label)) {
      if (/נקבה|אישה|בחורה|בת/.test(value)) result.gender = "female";
      else if (/זכר|גבר|בחור|בן/.test(value)) result.gender = "male";
    } else if (/^(תאריך לידה|נולד|נולדה|ת\. ?לידה)$/.test(label)) {
      const d = value.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
      if (d) result.dateOfBirth = `${d[3]}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`;
    } else if (/^(מגזר|זרם|סגנון|חוג|קהילה)$/.test(label)) {
      result.sector = /חב.{0,2}ד/.test(value) ? "chabad" : optionIn(value, sectorOptions);
    } else if (/^(אזור|איזור)$/.test(label)) {
      result.region = regionOptions.find((o) => value.includes(labelOf(regionOptions, o.value)))?.value;
    } else if (/^(גילאים|טווח גילאים|גיל מבוקש)$/.test(label)) {
      const range = value.match(/(\d{2})\s*[-–עד]+\s*(\d{2})/);
      if (range) {
        const ages = [Number(range[1]), Number(range[2])].sort((a, b) => a - b);
        [result.prefAgeMin, result.prefAgeMax] = ages;
      }
    }
  }

  result.phone = text.match(/(?:\+972[-\s]?|0)5\d(?:[-\s]?\d){7}/)?.[0];
  result.email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+\w/)?.[0];
  return Object.fromEntries(Object.entries(result).filter(([, v]) => v !== undefined)) as Parsed;
};
