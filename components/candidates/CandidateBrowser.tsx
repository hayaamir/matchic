"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ageFrom, relativeDay } from "@/lib/dates";
import { labelOf, maritalLabel, maritalOptions, regionOptions, sectorOptions, shlichutOptions, statusOptions, styleOptions } from "@/lib/labels";
import type { Option } from "@/lib/labels";
import type { CandidateStatus, Gender } from "@/lib/schema";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Portrait } from "@/components/ui/Portrait";

type Item = {
  id: string; firstName: string; lastName: string; gender: Gender; dateOfBirth: string;
  city: string | null; region: string | null; style: string | null; sector: string;
  maritalStatus: string | null; shlichut: string | null; status: CandidateStatus; tags: string[];
  phone: string; needsReview: boolean; occupation: string | null; education: string | null;
  about: string | null; photoId?: string; matches: number; updatedAt: Date;
};
type CandidateBrowserProps = { candidates: Item[]; initialStatus: string };

const emptyFilters = { status: "", region: "", style: "", sector: "", maritalStatus: "", shlichut: "", tag: "", ageMin: "", ageMax: "" };
type Filters = typeof emptyFilters;

const filterOptions: Partial<Record<keyof Filters, Option[]>> = {
  status: [...statusOptions, { value: "review", label: "שאלון לבדיקה" }],
  region: regionOptions,
  style: styleOptions,
  sector: sectorOptions,
  maritalStatus: maritalOptions,
  shlichut: shlichutOptions,
};

const filterLabel = (key: keyof Filters, value: string) => {
  if (key === "ageMin") return `מגיל ${value}`;
  if (key === "ageMax") return `עד גיל ${value}`;
  return labelOf(filterOptions[key] ?? [], value) || value;
};

export const CandidateBrowser = ({ candidates, initialStatus }: CandidateBrowserProps) => {
  const [gender, setGender] = useState<Gender | "">("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters, status: initialStatus });
  const deferredQuery = useDeferredValue(query);
  const tags = useMemo(() => [...new Set(candidates.flatMap((c) => c.tags))].sort(), [candidates]);

  const matching = useMemo(() => {
    const words = deferredQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return candidates.filter((c) => {
      const age = ageFrom(c.dateOfBirth) ?? 0;
      const haystack = [c.firstName, c.lastName, c.city, c.phone, c.phone.replace(/\D/g, ""), c.occupation, c.education, c.about, ...c.tags].join(" ").toLowerCase();
      return (
        words.every((w) => haystack.includes(w)) &&
        (!filters.status || (filters.status === "review" ? c.needsReview : c.status === filters.status)) &&
        (["region", "style", "sector", "maritalStatus", "shlichut"] as const).every((k) => !filters[k] || c[k] === filters[k]) &&
        (!filters.tag || c.tags.includes(filters.tag)) &&
        (!filters.ageMin || age >= Number(filters.ageMin)) &&
        (!filters.ageMax || age <= Number(filters.ageMax))
      );
    });
  }, [candidates, deferredQuery, filters]);
  const shown = gender ? matching.filter((c) => c.gender === gender) : matching;
  const active = (Object.entries(filters) as [keyof Filters, string][]).filter(([, value]) => value);
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }));

  const select = (key: keyof Filters, label: string, options: Option[]) => (
    <label className="text-sm text-ink-soft">
      {label}
      <select value={filters[key]} onChange={set(key)} className="control mt-1">
        <option value="">הכול</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );

  const tabs: { value: Gender | ""; label: string }[] = [
    { value: "", label: "כולם" },
    { value: "female", label: "נשים" },
    { value: "male", label: "גברים" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="סינון לפי מין" className="inline-flex rounded-full bg-paper p-1">
          {tabs.map((t) => (
            <button key={t.value} type="button" aria-pressed={gender === t.value} onClick={() => setGender(t.value)} className={cn("min-h-10 rounded-full px-4 text-[15px] font-medium", gender === t.value ? "bg-white shadow-sm" : "text-ink-soft")}>
              {t.label} <span className="text-ink-muted">{t.value ? matching.filter((c) => c.gender === t.value).length : matching.length}</span>
            </button>
          ))}
        </div>
        <div className="relative min-w-56 flex-1">
          <Search size={18} aria-hidden="true" className="absolute start-3.5 top-3.5 text-ink-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="חיפוש חופשי" placeholder="שם, עיר, טלפון, עיסוק או תגית" className="control ps-10" />
        </div>
      </div>

      <details className="mt-3">
        <summary className="inline-block py-2 text-[15px] font-medium text-accent-deep">סינון מתקדם</summary>
        <div className="mt-2 grid grid-cols-2 gap-3 rounded-2xl bg-paper p-4 sm:grid-cols-3 lg:grid-cols-5">
          {select("status", "סטטוס", filterOptions.status!)}
          {select("region", "אזור", regionOptions)}
          {select("style", "סגנון", styleOptions)}
          {select("shlichut", "שליחות", shlichutOptions)}
          {select("maritalStatus", "מצב משפחתי", maritalOptions)}
          {select("sector", "מגזר", sectorOptions)}
          {tags.length > 0 && select("tag", "תגית", tags.map((t) => ({ value: t, label: t })))}
          <label className="text-sm text-ink-soft">מגיל<input type="number" inputMode="numeric" value={filters.ageMin} onChange={set("ageMin")} className="control mt-1" /></label>
          <label className="text-sm text-ink-soft">עד גיל<input type="number" inputMode="numeric" value={filters.ageMax} onChange={set("ageMax")} className="control mt-1" /></label>
        </div>
      </details>

      {active.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {active.map(([key, value]) => (
            <button key={key} type="button" onClick={() => setFilters((f) => ({ ...f, [key]: "" }))} aria-label={`הסרת הסינון ${filterLabel(key, value)}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent-soft px-3 text-sm font-medium text-accent-deep hover:bg-accent-tint">
              {filterLabel(key, value)} <X size={14} aria-hidden="true" />
            </button>
          ))}
          {active.length > 1 && <button type="button" className="px-2 text-sm text-ink-soft hover:text-ink" onClick={() => setFilters(emptyFilters)}>ניקוי הכול</button>}
        </div>
      )}

      <p role="status" className="sr-only">{shown.length} תוצאות</p>
      {shown.length === 0 && <p className="mt-8 rounded-2xl bg-paper p-6 text-ink-soft">אין משודכים שמתאימים לחיפוש. נסי להסיר חלק מהסינון.</p>}
      <ul className="mt-5 divide-y overflow-hidden rounded-3xl border bg-white">
        {shown.map((c) => (
          <li key={c.id}>
            <Link href={`/candidates/${c.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 px-4 py-3.5 hover:bg-paper md:grid-cols-[auto_1.3fr_1.6fr_1fr_auto]">
              <Portrait name={c.firstName} gender={c.gender} photoId={c.photoId} className="size-14" />
              <span className="min-w-0">
                <b className="block truncate font-display text-xl font-bold">{c.firstName} {c.lastName}</b>
                <span className="block truncate text-[15px] text-ink-soft">{[ageFrom(c.dateOfBirth), c.city].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="hidden min-w-0 text-[15px] text-ink-soft md:block">
                <span className="block truncate">{[labelOf(styleOptions, c.style), maritalLabel(c.maritalStatus, c.gender)].filter(Boolean).join(" · ")}</span>
                <span className="block truncate">{c.occupation ?? c.education}</span>
              </span>
              <span className="hidden min-w-0 text-sm text-ink-muted md:block">
                <span className="block">{c.matches === 0 ? "בלי הצעות" : c.matches === 1 ? "הצעה אחת" : `${c.matches} הצעות`}</span>
                <span className="block">עודכן: {relativeDay(c.updatedAt)}</span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <StatusBadge status={c.status} />
                {c.needsReview && <Badge tone="amber">שאלון לבדיקה</Badge>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};
