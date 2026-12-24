import { Link } from "@/i18n/navigation";
import { ageFrom, relativeDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { stageOptions } from "@/lib/labels";
import type { MatchListItem } from "@/lib/dal/matches/getMatches.dal";
import { MatchRow } from "@/components/matches/MatchRow";
import { Portrait } from "@/components/ui/Portrait";

const tones = ["bg-silver", "bg-accent-soft", "bg-accent-tint", "bg-blush"];

type MatchBoardProps = { matches: MatchListItem[]; userId: string };

export const MatchBoard = ({ matches, userId }: MatchBoardProps) => {
  const open = stageOptions.filter((s) => s.value !== "engaged" && s.value !== "declined");
  const closed = matches.filter((m) => m.stage === "engaged" || m.stage === "declined");

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {open.map((stage, i) => {
          const inStage = matches.filter((m) => m.stage === stage.value);
          return (
            <section key={stage.value} className={cn("rounded-3xl p-3", tones[i])}>
              <h2 className="px-2 pt-1 pb-3 text-2xl">
                {stage.label} <span className="font-sans text-base font-normal">{inStage.length}</span>
              </h2>
              <ul className="space-y-2.5">
                {inStage.length === 0 && <li className="px-2 pb-2 text-sm">אין הצעות בשלב הזה</li>}
                {inStage.map((m) => {
                  const partner = [m.userA, m.userB].find((u) => u.id !== userId);
                  return (
                    <li key={m.id}>
                      <Link href={`/matches/${m.id}`} className="block rounded-2xl bg-white p-3.5 hover:bg-page">
                        {[m.candidateA, m.candidateB].map((p) => (
                          <span key={p.id} className="flex items-center gap-2.5 py-1">
                            <Portrait name={p.firstName} gender={p.gender} photoId={p.candidateImages[0]?.id} className="size-9 text-base" />
                            <span className="min-w-0 truncate font-medium">{p.firstName} {p.lastName}, {ageFrom(p.dateOfBirth)}</span>
                          </span>
                        ))}
                        <span className="mt-2 block border-t pt-2 text-sm text-ink-muted">
                          {m.tasks[0] ? `משימה: ${m.tasks[0].title}` : `עודכן: ${relativeDay(m.updatedAt)}`}
                          {partner && <span className="block">עם {partner.name}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      {closed.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl">הסתיימו</h2>
          <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
            {closed.map((m) => <li key={m.id}><MatchRow match={m} userId={userId} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
};
