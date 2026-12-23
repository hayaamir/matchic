import type { MatchProfile } from "@/lib/matching";

type Example = MatchProfile & { line: string };

const year = new Date().getFullYear();
const person = (
  gender: "male" | "female",
  id: string,
  firstName: string,
  age: number,
  line: string,
  over: Partial<MatchProfile>
): Example => ({
  id, firstName, gender, line, lastName: "", dateOfBirth: `${year - age}-01-01`, sector: "chabad",
  region: "center", style: "hasidic", shlichut: "open", maritalStatus: "single", childrenCount: 0,
  isCohen: false, heightCm: null, fatherName: null, motherName: null, prefAgeMin: null,
  prefAgeMax: null, prefHeightMin: null, prefHeightMax: null, prefRegions: [], prefMarital: [],
  prefStyles: [], prefSectors: [], prefShlichut: null, ...over,
});

// Made-up people. The scores next to them come from the real matching code.
export const exampleWomen = [
  person("female", "w1", "שירה", 23, "גננת, חולמת על שליחות", { shlichut: "yes", region: "center" }),
  person("female", "w2", "נעמי", 27, "אדריכלית, ירושלמית", { style: "open", shlichut: "no", region: "jerusalem" }),
  person("female", "w3", "דבורי", 31, "גרושה, מורה למוזיקה", { style: "balanced", shlichut: "open", region: "haifa", maritalStatus: "divorced" }),
];
export const exampleMen = [
  person("male", "m1", "יואב", 33, "גרוש, מהנדס, מחיפה", { style: "balanced", shlichut: "open", region: "haifa", maritalStatus: "divorced" }),
  person("male", "m2", "מענדל", 25, "אחרי קבוצה, רוצה שליחות", { shlichut: "yes", region: "center" }),
  person("male", "m3", "איתן", 29, "כהן, מתכנת, ירושלמי", { style: "open", shlichut: "no", region: "jerusalem", isCohen: true }),
];

export const exampleCard = `*שם:* חיה כהן
*תאריך לידה:* 14.3.2002
*מצב משפחתי:* רווקה
*עיר:* כפר חב"ד
*מגזר:* חב"ד
*גובה:* 1.64
*לימודים:* סמינר בית רבקה
*עיסוק:* מעצבת גרפית
*מחפשת:* בחור חם, עם שמחת חיים
*לפרטים:* 050-0000000`;
