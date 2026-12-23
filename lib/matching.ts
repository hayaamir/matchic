import { ageFrom } from "@/lib/schema";
import type { Gender } from "@/lib/schema";

export type MatchProfile = {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  dateOfBirth: string;
  sector: string;
  region: string | null;
  style: string | null;
  shlichut: string | null;
  maritalStatus: string | null;
  childrenCount: number;
  isCohen: boolean;
  heightCm: number | null;
  fatherName: string | null;
  motherName: string | null;
  prefAgeMin: number | null;
  prefAgeMax: number | null;
  prefHeightMin: number | null;
  prefHeightMax: number | null;
  prefRegions: string[];
  prefMarital: string[];
  prefStyles: string[];
  prefSectors: string[];
  prefShlichut: string | null;
};

export type Criterion =
  | "age"
  | "style"
  | "shlichut"
  | "sector"
  | "region"
  | "marital"
  | "height";

export type Weights = Record<Criterion, number>;

export const defaultWeights: Weights = {
  age: 25,
  style: 20,
  shlichut: 15,
  sector: 10,
  region: 10,
  marital: 10,
  height: 5,
};

export const criterionLabels: Record<Criterion, string> = {
  age: "גיל",
  style: "סגנון",
  shlichut: "שליחות",
  sector: "מגזר",
  region: "אזור",
  marital: "מצב משפחתי",
  height: "גובה",
};

export type CriterionResult = {
  key: Criterion;
  score: number | null; // 0..1, null when there is not enough information
};

export type MatchResult = {
  score: number; // 0..100
  coverage: number; // 0..100, how much of the weight we had information for
  criteria: CriterionResult[];
  warnings: string[];
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));

// 1 inside the range, falling to 0 at `slack` outside it.
const inRange = (
  value: number,
  min: number | null,
  max: number | null,
  slack: number
) => {
  if (min !== null && value < min) return clamp(1 - (min - value) / slack);
  if (max !== null && value > max) return clamp(1 - (value - max) / slack);
  return 1;
};

// The weaker side counts more: a match that suits only one of them is not a match.
const both = (a: number | null, b: number | null) => {
  if (a === null) return b;
  if (b === null) return a;
  if (a === 0 || b === 0) return 0; // one flat refusal is enough
  return (Math.min(a, b) + (a + b) / 2) / 2;
};

const styleOrder: Record<string, number> = {
  very_hasidic: 0,
  hasidic: 1,
  balanced: 2,
  newly_religious: 2.5,
  open: 3,
};

const listScore = (prefs: string[], value: string | null, miss: number) =>
  prefs.length === 0 || !value ? null : prefs.includes(value) ? 1 : miss;

const shlichutScore = (a: string, b: string) => {
  if (a === b) return 1;
  return a === "open" || b === "open" ? 0.75 : 0;
};

const sameName = (a: string | null, b: string | null) => {
  const clean = (s: string | null) =>
    (s ?? "").replace(/["'׳״.]/g, "").replace(/^(הרב|רב|דר|ר|מר|גב)\s+/, "").trim();
  return clean(a) !== "" && clean(a) === clean(b);
};

const ageScore = (man: MatchProfile, woman: MatchProfile) => {
  const manAge = ageFrom(man.dateOfBirth);
  const womanAge = ageFrom(woman.dateOfBirth);
  if (manAge === null || womanAge === null) return null;

  const gap = manAge - womanAge;
  const usual = gap >= -1 && gap <= 5 ? 1 : clamp(1 - (gap < -1 ? -1 - gap : gap - 5) / 6);
  const hasPref = (p: MatchProfile) => p.prefAgeMin !== null || p.prefAgeMax !== null;
  const manSide = hasPref(man) ? inRange(womanAge, man.prefAgeMin, man.prefAgeMax, 4) : usual;
  const womanSide = hasPref(woman) ? inRange(manAge, woman.prefAgeMin, woman.prefAgeMax, 4) : usual;
  return both(manSide, womanSide);
};

// Reasons a pair must never be suggested, whatever the score.
export const isImpossible = (a: MatchProfile, b: MatchProfile) => {
  if (a.gender === b.gender) return true;
  const man = a.gender === "male" ? a : b;
  const woman = a.gender === "male" ? b : a;
  if (man.isCohen && woman.maritalStatus === "divorced") return true;
  if (
    sameName(man.lastName, woman.lastName) &&
    sameName(man.fatherName, woman.fatherName) &&
    sameName(man.motherName, woman.motherName)
  )
    return true;
  return ageScore(man, woman) === 0;
};

export const combineScore = (criteria: CriterionResult[], weights: Weights) => {
  const known = criteria.filter((c) => c.score !== null);
  const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
  const knownWeight = known.reduce((sum, c) => sum + weights[c.key], 0);
  if (totalWeight === 0 || knownWeight === 0) return null;

  const raw = known.reduce((sum, c) => sum + c.score! * weights[c.key], 0) / knownWeight;
  const coverage = knownWeight / totalWeight;
  // Missing details pull the score toward the middle, so an empty card never tops the list.
  const score = raw * coverage + 0.5 * (1 - coverage);
  return { score: Math.round(score * 100), coverage: Math.round(coverage * 100) };
};

export const scoreMatch = (
  a: MatchProfile,
  b: MatchProfile,
  weights: Weights = defaultWeights
): MatchResult | null => {
  if (isImpossible(a, b)) return null;
  const man = a.gender === "male" ? a : b;
  const woman = a.gender === "male" ? b : a;

  const style = () => {
    const byPrefs = both(
      listScore(man.prefStyles, woman.style, 0.2),
      listScore(woman.prefStyles, man.style, 0.2)
    );
    if (byPrefs !== null) return byPrefs;
    if (!man.style || !woman.style) return null;
    return clamp(1 - Math.abs(styleOrder[man.style] - styleOrder[woman.style]) / 3);
  };

  const shlichut = () => {
    const side = (self: MatchProfile, other: MatchProfile) => {
      const wanted = self.prefShlichut ?? self.shlichut;
      return wanted && other.shlichut ? shlichutScore(wanted, other.shlichut) : null;
    };
    return both(side(man, woman), side(woman, man));
  };

  const region = () => {
    const byPrefs = both(
      listScore(man.prefRegions, woman.region, 0.3),
      listScore(woman.prefRegions, man.region, 0.3)
    );
    if (byPrefs !== null) return byPrefs;
    if (!man.region || !woman.region) return null;
    return man.region === woman.region ? 1 : 0.5;
  };

  const sector = () =>
    both(
      listScore(man.prefSectors, woman.sector, 0.1),
      listScore(woman.prefSectors, man.sector, 0.1)
    ) ?? (man.sector === woman.sector ? 1 : 0.35);

  const marital = () => {
    const byPrefs = both(
      listScore(man.prefMarital, woman.maritalStatus, 0),
      listScore(woman.prefMarital, man.maritalStatus, 0)
    );
    if (byPrefs !== null) return byPrefs;
    if (!man.maritalStatus || !woman.maritalStatus) return null;
    const single = (p: MatchProfile) => p.maritalStatus === "single";
    return single(man) === single(woman) ? 1 : 0.4;
  };

  const height = () => {
    const side = (self: MatchProfile, other: MatchProfile) =>
      other.heightCm !== null && (self.prefHeightMin !== null || self.prefHeightMax !== null)
        ? inRange(other.heightCm, self.prefHeightMin, self.prefHeightMax, 10)
        : null;
    return both(side(man, woman), side(woman, man));
  };

  const criteria: CriterionResult[] = [
    { key: "age", score: ageScore(man, woman) },
    { key: "style", score: style() },
    { key: "shlichut", score: shlichut() },
    { key: "sector", score: sector() },
    { key: "region", score: region() },
    { key: "marital", score: marital() },
    { key: "height", score: height() },
  ];

  const combined = combineScore(criteria, weights);
  if (!combined) return null;

  const warnings: string[] = [];
  if (sameName(woman.firstName, man.motherName))
    warnings.push("שם הכלה כשם החמות. כדאי לברר אם מקפידים");
  if (sameName(man.firstName, woman.fatherName))
    warnings.push("שם החתן כשם החותן. כדאי לברר אם מקפידים");
  if (criteria.find((c) => c.key === "shlichut")?.score === 0)
    warnings.push("ציפיות הפוכות לגבי שליחות");
  if (criteria.find((c) => c.key === "marital")?.score === 0)
    warnings.push("מצב משפחתי שלא ביקשו");
  if (man.childrenCount + woman.childrenCount > 0) warnings.push("יש ילדים מנישואים קודמים");

  return { ...combined, criteria, warnings };
};

export type Pair<T> = { man: T; woman: T; result: MatchResult };

// Gale-Shapley: no man and woman would both prefer each other over the pair they were given.
export const stablePairs = <T extends MatchProfile>(
  men: T[],
  women: T[],
  { minScore = 55, exclude = new Set<string>() }: { minScore?: number; exclude?: Set<string> } = {}
): Pair<T>[] => {
  const options = new Map<string, { woman: T; result: MatchResult }[]>();
  for (const man of men) {
    const list = women.flatMap((woman) => {
      if (exclude.has(`${man.id}:${woman.id}`)) return [];
      const result = scoreMatch(man, woman);
      return result && result.score >= minScore ? [{ woman, result }] : [];
    });
    list.sort((x, y) => y.result.score - x.result.score || x.woman.id.localeCompare(y.woman.id));
    options.set(man.id, list);
  }

  const engaged = new Map<string, Pair<T>>();
  const free = [...men];
  while (free.length > 0) {
    const man = free.shift()!;
    const next = options.get(man.id)!.shift();
    if (!next) continue;
    const current = engaged.get(next.woman.id);
    if (!current || next.result.score > current.result.score) {
      engaged.set(next.woman.id, { man, woman: next.woman, result: next.result });
      if (current) free.push(current.man);
    } else {
      free.push(man);
    }
  }
  return [...engaged.values()].sort((a, b) => b.result.score - a.result.score);
};
