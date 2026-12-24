"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { labelOf, maritalLabel, styleOptions } from "@/lib/labels";
import { combineScore, criterionLabels, defaultWeights } from "@/lib/matching";
import type { Criterion, MatchResult } from "@/lib/matching";
import { ageFrom } from "@/lib/dates";
import type { Gender } from "@/lib/schema";
import { createMatchAction } from "@/lib/actions/matches.actions";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { Portrait } from "@/components/ui/Portrait";
import { useAction } from "@/components/ui/useAction";

type Suggestion = {
  candidate: {
    id: string; firstName: string; lastName: string; gender: Gender; dateOfBirth: string; city: string | null;
    occupation: string | null; style: string | null; maritalStatus: string | null; candidateImages: { id: string }[];
  };
  result: MatchResult;
};
type SuggestionListProps = { candidateId: string; suggestions: Suggestion[] };

export const SuggestionList = ({ candidateId, suggestions }: SuggestionListProps) => {
  const router = useRouter();
  const [weights, setWeights] = useState(defaultWeights);
  const { isPending, run } = useAction();

  const ranked = useMemo(
    () =>
      suggestions
        .map((s) => ({ ...s, score: combineScore(s.result.criteria, weights)?.score ?? 0 }))
        .sort((a, b) => b.score - a.score),
    [suggestions, weights]
  );

  return (
    <>
      <details className="mb-6 rounded-2xl bg-paper p-5">
        <summary className="font-medium text-accent-deep">מה הכי חשוב כאן? שינוי המשקלים</summary>
        <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(defaultWeights) as Criterion[]).map((key) => (
            <label key={key} className="text-[15px]">
              <span className="flex justify-between">{criterionLabels[key]} <span className="text-ink-muted">{weights[key]}</span></span>
              <input type="range" min={0} max={50} step={5} value={weights[key]} onChange={(e) => setWeights((w) => ({ ...w, [key]: Number(e.target.value) }))} className="mt-1 w-full accent-accent-deep" />
            </label>
          ))}
          <button type="button" className="btn-quiet justify-self-start" onClick={() => setWeights(defaultWeights)}>חזרה לברירת המחדל</button>
        </div>
      </details>
      <ol className="divide-y rounded-3xl border bg-white px-5">
        {ranked.map(({ candidate: c, result, score }) => (
          <li key={c.id} className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3 py-5 md:grid-cols-[auto_1fr_1.3fr_auto]">
            <Portrait name={c.firstName} gender={c.gender} photoId={c.candidateImages[0]?.id} className="size-16" />
            <div className="min-w-0">
              <Link href={`/candidates/${c.id}`} className="text-lg font-bold hover:text-accent-deep">{c.firstName} {c.lastName}</Link>
              <p className="text-ink-soft">{[ageFrom(c.dateOfBirth), c.city, maritalLabel(c.maritalStatus, c.gender)].filter(Boolean).join(" · ")}</p>
              <p className="truncate text-ink-soft">{[labelOf(styleOptions, c.style), c.occupation].filter(Boolean).join(" · ")}</p>
            </div>
            <div className="max-md:col-span-2"><MatchReasons criteria={result.criteria} warnings={result.warnings} /></div>
            <div className="flex items-center gap-4 max-md:col-span-2 md:flex-col md:items-end md:gap-2">
              <span className="text-3xl font-display font-black">{score}%</span>
              <button type="button" className="btn-primary" disabled={isPending} onClick={() => run(() => createMatchAction(candidateId, c.id), (r) => { toast.success("ההצעה נפתחה"); router.push(`/matches/${r.id}`); })}>
                פתיחת הצעה
              </button>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
};
