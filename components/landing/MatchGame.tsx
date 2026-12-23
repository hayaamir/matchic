"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { ageFrom } from "@/lib/dates";
import { isImpossible, scoreMatch } from "@/lib/matching";
import { cn } from "@/lib/utils";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { Portrait } from "@/components/ui/Portrait";
import { exampleMen, exampleWomen } from "./examples";

type Person = (typeof exampleMen)[number];

const verdict = (score: number) => {
  if (score >= 80) return "בשביל זה מרימים טלפון";
  if (score >= 60) return "שווה בירור";
  return "אפשר, אבל יש זוג טוב יותר";
};

type PersonButtonProps = { person: Person; selected: boolean; onSelect: () => void };

const PersonButton = ({ person, selected, onSelect }: PersonButtonProps) => {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col items-center gap-2 rounded-3xl p-3 text-center transition sm:flex-row sm:gap-4 sm:p-4 sm:text-start",
        selected ? "bg-white shadow-[0_20px_50px_-26px_rgb(70_40_60/0.4)]" : "hover:bg-white/60"
      )}
    >
      <Portrait name={person.firstName} gender={person.gender} className={cn("size-16 text-3xl transition sm:size-20", selected && "ring-1 ring-accent-deep ring-offset-4")} />
      <span>
        <span className="block text-xl leading-tight sm:text-2xl">{person.firstName}, {ageFrom(person.dateOfBirth)}</span>
        <span className="text-sm leading-snug text-ink-soft sm:text-[15px]">{person.line}</span>
      </span>
    </button>
  );
};

// The visitor makes a match herself. Every score is computed by the code the product runs on.
export const MatchGame = () => {
  const [womanAt, setWoman] = useState<number | null>(null);
  const [manAt, setMan] = useState<number | null>(null);
  const woman = womanAt === null ? null : exampleWomen[womanAt];
  const man = manAt === null ? null : exampleMen[manAt];
  const result = woman && man ? scoreMatch(man, woman) : null;
  const blocked = woman && man && isImpossible(man, woman);
  const y = (at: number) => 50 + at * 100;

  return (
    <div>
      <div className="grid grid-cols-[1fr_72px_1fr] sm:grid-cols-[1fr_200px_1fr]">
        <div className="grid auto-rows-fr items-center" role="group" aria-label="בחירת כלה">
          {exampleWomen.map((p, i) => <PersonButton key={p.id} person={p} selected={womanAt === i} onSelect={() => setWoman(i)} />)}
        </div>
        {/* The page is right to left, so the women stand on the right end of the thread. */}
        <svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true" className="size-full">
          {womanAt !== null && manAt !== null && (
            <path
              key={`${womanAt}-${manAt}`}
              className="thread-in"
              d={blocked
                ? `M200 ${y(womanAt)}C160 ${y(womanAt)} 150 ${y(womanAt) + 12} 128 ${y(womanAt) + 30}`
                : `M200 ${y(womanAt)}C90 ${y(womanAt)} 110 ${y(manAt)} 0 ${y(manAt)}`}
              stroke={blocked ? "var(--mc-danger)" : "var(--mc-accent-deep)"}
              strokeWidth={result ? 1 + result.score / 40 : 1.5}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              fill="none"
            />
          )}
        </svg>
        <div className="grid auto-rows-fr items-center" role="group" aria-label="בחירת חתן">
          {exampleMen.map((p, i) => <PersonButton key={p.id} person={p} selected={manAt === i} onSelect={() => setMan(i)} />)}
        </div>
      </div>

      <div aria-live="polite" className="mx-auto mt-8 min-h-44 max-w-xl">
        {!woman || !man ? (
          <p className="pt-10 text-center text-lg text-ink-soft">
            {woman || man ? `ועם מי תחברי את ${(woman ?? man)?.firstName}?` : "בחרי כלה וחתן, ותראי מה המערכת חושבת."}
          </p>
        ) : (
          <div key={`${woman.id}${man.id}`} className="pop rounded-3xl bg-white p-6 shadow-[0_30px_70px_-34px_rgb(70_40_60/0.4)] sm:p-7">
            {result ? (
              <div className="flex items-start gap-5 sm:gap-7">
                <span className="text-6xl leading-none text-accent-deep sm:text-7xl font-light">{result.score}</span>
                <div>
                  <p className="mb-2 text-2xl leading-tight font-normal">{verdict(result.score)}</p>
                  <MatchReasons criteria={result.criteria} warnings={result.warnings} />
                </div>
              </div>
            ) : (
              <>
                <p className="text-2xl font-normal">החוט הזה לא ייקשר</p>
                <p className="mt-1 text-ink-soft">
                  {man.isCohen && woman.maritalStatus === "divorced" ? `${man.firstName} כהן ו${woman.firstName} גרושה. המערכת עוצרת לפני שמישהו נפגע.` : "פער הגילים גדול מדי, אז הזוג לא יוצע."}
                </p>
              </>
            )}
            <button type="button" className="btn-quiet mt-3 -ms-3" onClick={() => { setWoman(null); setMan(null); }}>
              <RotateCcw size={16} aria-hidden="true" /> זוג אחר
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
