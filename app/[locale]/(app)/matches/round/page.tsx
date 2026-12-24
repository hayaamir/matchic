import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { ageFrom } from "@/lib/dates";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getMatchRound } from "@/lib/dal/matches/getMatchRound.dal";
import { CreateMatchButton } from "@/components/matches/CreateMatchButton";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Portrait } from "@/components/ui/Portrait";
import { Still } from "@/components/ui/Still";

export const metadata: Metadata = { title: "סבב התאמות" };

const RoundPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const pairs = await getMatchRound(user.id);

  return (
    <>
      <PageHeader
        title="סבב התאמות"
        text="הצעה אחת לכל היותר לכל מי שממתין ואין לו הצעה פתוחה, כך שאין גבר ואישה ששניהם היו מתאימים יותר זה לזו. זה רעיון להתחיל ממנו. ההחלטה שלך."
      />
      {pairs.length === 0 ? (
        <EmptyState title="אין זוגות חדשים להציע" text="כדי שיהיו הצעות צריך גברים ונשים שממתינים, עם גיל, סגנון והעדפות ממולאים. כרטיס שהגיע משאלון נכנס לסבב אחרי שאישרת אותו.">
          <Link href="/candidates" className="btn-primary">למשודכים</Link>
        </EmptyState>
      ) : (
        <ol className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {pairs.map(({ man, woman, result }) => (
            <li key={man.id} className="panel flex flex-col">
              <div className="flex items-start justify-between">
                {[woman, man].map((p, i) => (
                  <Link key={p.id} href={`/candidates/${p.id}`} style={{ order: i * 2 }} className="flex w-32 flex-col items-center gap-2 text-center hover:text-accent-deep">
                    <Portrait name={p.firstName} gender={p.gender} photoId={p.candidateImages[0]?.id} className="size-20 text-3xl" />
                    <b className="leading-tight">{p.firstName} {p.lastName}, {ageFrom(p.dateOfBirth)}</b>
                  </Link>
                ))}
                <div style={{ order: 1 }} className="-mx-6 flex-1 pt-5 text-center">
                  <Still name="cups" className="mx-auto h-auto w-24" />
                  <span className="font-display text-3xl font-black">{result.score}%</span>
                </div>
              </div>
              <div className="mt-4 flex-1 border-t pt-4"><MatchReasons criteria={result.criteria} warnings={result.warnings} /></div>
              <div className="mt-4"><CreateMatchButton firstId={man.id} secondId={woman.id} /></div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
};

export default RoundPage;
