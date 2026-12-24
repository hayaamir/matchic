import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getMatches } from "@/lib/dal/matches/getMatches.dal";
import { MatchBoard } from "@/components/matches/MatchBoard";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "הצעות" };

const MatchesPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const matches = await getMatches(user.id);

  return (
    <>
      <PageHeader title="הצעות">
        <Link href="/matches/round" className="btn-primary">סבב התאמות</Link>
      </PageHeader>
      {matches.length === 0 ? (
        <EmptyState title="עוד אין הצעות" text="סבב התאמות עובר על כל מי שממתין ומציע לכל אחד לכל היותר הצעה אחת.">
          <Link href="/matches/round" className="btn-primary">להתחיל סבב</Link>
        </EmptyState>
      ) : (
        <MatchBoard matches={matches} userId={user.id} />
      )}
    </>
  );
};

export default MatchesPage;
