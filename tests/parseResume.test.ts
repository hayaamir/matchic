import { describe, expect, it } from "vitest";
import { parseResume } from "@/lib/parseResume";
import { toCsv } from "@/lib/csv";

describe("parseResume", () => {
  it("reads a typical WhatsApp card", () => {
    const parsed = parseResume(`*שם:* שירה לוי בן דוד
תאריך לידה: 4.3.2002
גובה: 1.65
מצב משפחתי: רווקה
מגזר: חב"ד
עיר: כפר חבד
לימודים: סמינר בית רבקה
על עצמי:
שמחה, אוהבת אנשים
ומנגנת
מה מחפשת: בחור לומד
עם לב טוב
גילאים: 22-27
טלפון: 052-123 4567`);
    expect(parsed).toMatchObject({
      firstName: "שירה", lastName: "לוי בן דוד", gender: "female", dateOfBirth: "2002-03-04", heightCm: 165,
      maritalStatus: "single", sector: "chabad", city: "כפר חבד", education: "סמינר בית רבקה",
      about: "שמחה, אוהבת אנשים\nומנגנת", lookingFor: "בחור לומד\nעם לב טוב", prefAgeMin: 22, prefAgeMax: 27,
      phone: "052-123 4567",
    });
  });
  it("returns nothing for text with no details", () => {
    expect(parseResume("שלום, מה שלומך?")).toEqual({});
  });
});

describe("toCsv", () => {
  it("escapes quotes and disarms formulas", () => {
    expect(toCsv([['חב"ד', "=1+1", null]])).toBe('\uFEFF"חב""ד","\'=1+1",""');
  });
});
