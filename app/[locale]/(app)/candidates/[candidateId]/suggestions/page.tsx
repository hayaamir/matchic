import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidate } from "@/lib/dal/candidates/getCandidate.dal";
import { getSuggestions } from "@/lib/dal/matches/getSuggestions.dal";
import { SuggestionList } from "@/components/matches/SuggestionList";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "התאמות" };

type Props = { params: Promise<{ candidateId: string }> };

const SuggestionsPage = async ({ params }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const { candidateId } = await params;
  const candidate = await getCandidate(user.id, candidateId);
  if (candidate?.access !== "owner") notFound();
  const suggestions = await getSuggestions(user.id, candidateId);

  return (
    <>
      <PageHeader
        title={`התאמות ל${candidate.firstName}`}
        text="מתוך המשודכים שלך שממתינים להצעה, בלי מי שכבר הוצע. הציון בודק את שני הצדדים, ופרטים חסרים מורידים אותו לכיוון האמצע."
      >
        <Link href={`/candidates/${candidate.id}`} className="btn-line">לכרטיס</Link>
        <Link href={`/network?for=${candidate.id}`} className="btn-line">חיפוש גם ברשת</Link>
      </PageHeader>
      {suggestions.length === 0 ? (
        <EmptyState title="אין כרגע התאמות אצלך" text="אפשר להוסיף משודכים, להרחיב את ההעדפות בכרטיס, או לחפש אצל שדכניות אחרות.">
          <Link href={`/network?for=${candidate.id}`} className="btn-primary">חיפוש ברשת</Link>
        </EmptyState>
      ) : (
        <SuggestionList candidateId={candidate.id} suggestions={suggestions} />
      )}
    </>
  );
};

export default SuggestionsPage;
