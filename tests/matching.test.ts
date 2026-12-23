import { describe, expect, it } from "vitest";
import { defaultWeights, scoreMatch, stablePairs } from "@/lib/matching";
import type { MatchProfile } from "@/lib/matching";
import { ageFrom, isRealDate } from "@/lib/dates";
import { candidateFormSchema, questionnaireFormSchema } from "@/lib/schema";
import { phoneKey } from "@/lib/phone";

const year = new Date().getFullYear();
const person = (over: Partial<MatchProfile>): MatchProfile => ({
  id: Math.random().toString(36), firstName: "א", lastName: "ב", gender: "male",
  dateOfBirth: `${year - 25}-01-01`, sector: "chabad", region: "center", style: "hasidic",
  shlichut: "yes", maritalStatus: "single", childrenCount: 0, isCohen: false, heightCm: 175,
  fatherName: null, motherName: null, prefAgeMin: null, prefAgeMax: null, prefHeightMin: null,
  prefHeightMax: null, prefRegions: [], prefMarital: [], prefStyles: [], prefSectors: [],
  prefShlichut: null, ...over,
});
const man = (o: Partial<MatchProfile> = {}) => person({ gender: "male", ...o });
const woman = (o: Partial<MatchProfile> = {}) =>
  person({ gender: "female", dateOfBirth: `${year - 23}-01-01`, heightCm: 163, ...o });

describe("scoreMatch", () => {
  it("scores a well suited pair high, in either order", () => {
    const m = man(), w = woman();
    expect(scoreMatch(m, w)!.score).toBeGreaterThan(90);
    expect(scoreMatch(m, w)).toEqual(scoreMatch(w, m));
  });
  it("never suggests the same gender, a cohen with a divorcee, or siblings", () => {
    expect(scoreMatch(man(), man())).toBeNull();
    expect(scoreMatch(man({ isCohen: true }), woman({ maritalStatus: "divorced" }))).toBeNull();
    expect(scoreMatch(man({ isCohen: true }), woman({ maritalStatus: "widowed" }))).not.toBeNull();
    const family = { lastName: "לוי", fatherName: "הרב משה", motherName: "חנה" };
    expect(scoreMatch(man(family), woman({ ...family, fatherName: "משה" }))).toBeNull();
  });
  it("drops pairs far outside the requested age", () => {
    expect(scoreMatch(man({ prefAgeMin: 28, prefAgeMax: 32 }), woman())).toBeNull();
    expect(scoreMatch(man({ prefAgeMin: 24, prefAgeMax: 32 }), woman())).not.toBeNull();
  });
  it("lowers the score when only one side is suited", () => {
    const happy = scoreMatch(man(), woman())!.score;
    const oneSided = scoreMatch(man(), woman({ prefStyles: ["open"] }))!.score;
    expect(oneSided).toBeLessThan(happy);
  });
  it("does not let an empty card win", () => {
    const empty = woman({ region: null, style: null, shlichut: null, maritalStatus: null });
    expect(scoreMatch(man(), empty)!.score).toBeLessThan(scoreMatch(man(), woman())!.score);
  });
  it("warns about names and opposite shlichut plans", () => {
    const r = scoreMatch(man({ motherName: "חיה" }), woman({ firstName: "חיה", shlichut: "no" }))!;
    expect(r.warnings).toHaveLength(2);
  });
  it("respects custom weights", () => {
    const w = woman({ region: "north" });
    const heavy = scoreMatch(man(), w, { ...defaultWeights, region: 100 })!.score;
    expect(heavy).toBeLessThan(scoreMatch(man(), w)!.score);
  });
});

describe("stablePairs", () => {
  it("returns a matching with no blocking pair", () => {
    const styles = ["very_hasidic", "hasidic", "balanced", "open"];
    const regions = ["north", "center", "south"];
    const men = Array.from({ length: 14 }, (_, i) => man({ id: `m${i}`, style: styles[i % 4], region: regions[i % 3], dateOfBirth: `${year - 22 - (i % 7)}-01-01` }));
    const women = Array.from({ length: 11 }, (_, i) => woman({ id: `w${i}`, style: styles[(i * 3) % 4], region: regions[(i * 2) % 3], dateOfBirth: `${year - 20 - (i % 6)}-01-01` }));
    const pairs = stablePairs(men, women);
    expect(new Set(pairs.map((p) => p.man.id)).size).toBe(pairs.length);
    expect(new Set(pairs.map((p) => p.woman.id)).size).toBe(pairs.length);
    for (const m of men) for (const w of women) {
      const s = scoreMatch(m, w)?.score ?? 0;
      if (s < 55) continue;
      const ms = pairs.find((p) => p.man.id === m.id)?.result.score ?? 0;
      const ws = pairs.find((p) => p.woman.id === w.id)?.result.score ?? 0;
      expect(s > ms && s > ws).toBe(false);
    }
  });
  it("skips pairs that were already tried", () => {
    const m = man({ id: "m" }), w = woman({ id: "w" });
    expect(stablePairs([m], [w])).toHaveLength(1);
    expect(stablePairs([m], [w], { exclude: new Set(["m:w"]) })).toHaveLength(0);
  });
});

describe("validation", () => {
  it("compares phones in any format", () => {
    expect(phoneKey("052-123 4567")).toBe(phoneKey("+972 52 1234567"));
    expect(phoneKey("abc")).toBeNull();
  });
  it("handles dates", () => {
    expect(isRealDate("2001-02-30")).toBe(false);
    expect(ageFrom("2000-06-15", new Date(2025, 5, 14))).toBe(24);
    expect(ageFrom("2000-06-15", new Date(2025, 5, 15))).toBe(25);
  });
  it("accepts a minimal form and rejects minors and reversed ranges", () => {
    const base = { firstName: "שירה", lastName: "לוי", gender: "female", dateOfBirth: "2000-01-01", phone: "0521234567" };
    expect(candidateFormSchema.safeParse(base).success).toBe(true);
    expect(candidateFormSchema.safeParse({ ...base, dateOfBirth: `${year - 10}-01-01` }).success).toBe(false);
    expect(candidateFormSchema.safeParse({ ...base, prefAgeMin: "30", prefAgeMax: "25" }).success).toBe(false);
    const halfFilled = questionnaireFormSchema.safeParse({ prefAgeMin: "30", prefAgeMax: "25" });
    expect(halfFilled.error?.issues.some((i) => i.path[0] === "prefAgeMax")).toBe(true);
  });
});
