import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { ageFrom, relativeDay } from "@/lib/dates";
import { labelOf, maritalLabel, regionOptions, shlichutOptions, stageOptions, styleOptions } from "@/lib/labels";
import { scoreMatch } from "@/lib/matching";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getMatch } from "@/lib/dal/matches/getMatch.dal";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { NoteForm } from "@/components/matches/NoteForm";
import { StageControl } from "@/components/matches/StageControl";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskList } from "@/components/tasks/TaskList";
import { StageBadge } from "@/components/ui/Badge";
import { Portrait } from "@/components/ui/Portrait";
import { Still } from "@/components/ui/Still";

export const metadata: Metadata = { title: "הצעה" };

type Props = { params: Promise<{ matchId: string }> };

const MatchPage = async ({ params }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const match = await getMatch(user.id, (await params).matchId);
  if (!match) notFound();

  const { candidateA: man, candidateB: woman } = match;
  const result = scoreMatch(man, woman);
  const partner = [match.userA, match.userB].find((u) => u.id !== user.id);
  const compare: [string, string | number | null, string | number | null][] = [
    ["גיל", ageFrom(woman.dateOfBirth), ageFrom(man.dateOfBirth)],
    ["עיר", woman.city, man.city],
    ["אזור", labelOf(regionOptions, woman.region), labelOf(regionOptions, man.region)],
    ["סגנון", labelOf(styleOptions, woman.style), labelOf(styleOptions, man.style)],
    ["שליחות", labelOf(shlichutOptions, woman.shlichut), labelOf(shlichutOptions, man.shlichut)],
    ["מצב משפחתי", maritalLabel(woman.maritalStatus, "female"), maritalLabel(man.maritalStatus, "male")],
    ["גובה", woman.heightCm, man.heightCm],
    ["לימודים", woman.education, man.education],
    ["עיסוק", woman.occupation, man.occupation],
    ["מה מחפשים", woman.lookingFor, man.lookingFor],
  ];

  return (
    <>
      <header className="mx-auto mb-8 flex max-w-xl items-start justify-between">
        <h1 className="sr-only">הצעה: {woman.firstName} {woman.lastName} ו{man.firstName} {man.lastName}</h1>
        {[woman, man].map((p, i) => (
          <Link key={p.id} href={`/candidates/${p.id}`} style={{ order: i * 2 }} className="flex w-32 shrink-0 flex-col items-center gap-2 text-center hover:text-accent-deep sm:w-44">
            <Portrait name={p.firstName} gender={p.gender} photoId={p.candidateImages[0]?.id} className="size-24 text-4xl sm:size-28" />
            <b className="font-display text-2xl leading-tight font-bold">{p.firstName} {p.lastName}</b>
          </Link>
        ))}
        <div style={{ order: 1 }} className="-mx-6 min-w-0 flex-1 pt-7 text-center sm:-mx-10">
          <Still name="cups" className="mx-auto mb-3 h-auto w-28 sm:w-40" />
          <StageBadge stage={match.stage} />
        </div>
      </header>

      <StageControl id={match.id} names={`${woman.firstName} ו${man.firstName}`} stage={match.stage} closeReason={match.closeReason} />
      {partner && (
        <p className="mt-4 rounded-2xl bg-sage-soft px-5 py-3 text-sage">
          הצעה משותפת עם {partner.name}{partner.phone && <>, <a href={`tel:${partner.phone}`} dir="ltr" className="font-medium underline">{partner.phone}</a></>}. ההערות ביומן ההצעה גלויות לשתיכן.
        </p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_1fr]">
        <section>
          <h2 className="mb-3 text-2xl">זה מול זו</h2>
          {result && (
            <div className="mb-5 flex gap-5 rounded-3xl bg-accent-soft p-5">
              <span className="font-display text-6xl leading-none font-black">{result.score}%</span>
              <MatchReasons criteria={result.criteria} warnings={result.warnings} />
            </div>
          )}
          <table className="w-full table-fixed text-[15px]">
            <thead>
              <tr className="border-b text-start">
                <th scope="col" className="w-24 py-2"><span className="sr-only">נושא</span></th>
                <th scope="col" className="py-2 text-start">{woman.firstName}</th>
                <th scope="col" className="py-2 text-start">{man.firstName}</th>
              </tr>
            </thead>
            <tbody>
              {compare.filter(([, a, b]) => a || b).map(([label, a, b]) => (
                <tr key={label} className="border-b align-top">
                  <th scope="row" className="py-2.5 pe-2 text-start font-normal text-ink-muted">{label}</th>
                  <td className="py-2.5 pe-3 break-words">{a || "לא ידוע"}</td>
                  <td className="py-2.5 break-words">{b || "לא ידוע"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="grid grid-cols-1 content-start gap-10">
          <section>
            <h2 className="mb-3 text-2xl">משימות</h2>
            <TaskForm matchId={match.id} />
            <TaskList tasks={match.tasks} />
          </section>
          <section>
            <h2 className="mb-3 text-2xl">יומן ההצעה</h2>
            <NoteForm matchId={match.id} />
            <ol className="mt-5 space-y-4 border-s-2 border-accent-tint ps-4">
              {match.events.map((event) => (
                <li key={event.id}>
                  <p className="break-words whitespace-pre-line">
                    {event.kind === "stage" ? <b>עבר לשלב: {labelOf(stageOptions, event.text)}</b> : event.text}
                  </p>
                  <p className="text-sm text-ink-muted">{relativeDay(event.createdAt)}{partner && event.user && ` · ${event.user.name}`}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
};

export default MatchPage;
