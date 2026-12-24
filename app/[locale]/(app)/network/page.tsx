import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidates } from "@/lib/dal/candidates/getCandidates.dal";
import { consumeRateLimit } from "@/lib/dal/security/consumeRateLimit.dal";
import { getShareRequests } from "@/lib/dal/network/getShareRequests.dal";
import { searchNetwork } from "@/lib/dal/network/searchNetwork.dal";
import { NetworkResults } from "@/components/network/NetworkResults";
import { RequestLists } from "@/components/network/RequestLists";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "רשת השדכניות" };

type Props = { searchParams: Promise<{ for?: string }> };

const NetworkPage = async ({ searchParams }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");

  if (!user.approvedAt)
    return (
      <>
        <PageHeader title="רשת השדכניות" />
        <EmptyState title="החשבון מחכה לאישור" text="כדי לשמור על המשודכים, מנהלת המערכת מאשרת כל שדכנית לפני שהרשת נפתחת לה. כל שאר המערכת כבר עובדת." />
      </>
    );

  const [candidates, requests, { for: requestedId }] = await Promise.all([
    getCandidates(user.id),
    getShareRequests(user.id),
    searchParams,
  ]);
  const selected = candidates.find((c) => c.id === requestedId);
  // Without a limit, searching with many made-up candidates could map out other matchmakers' lists.
  const allowed = !selected || (await consumeRateLimit(`network:${user.id}`, 60, 60 * 60));
  const results = selected && allowed ? await searchNetwork(user.id, selected.id) : null;

  return (
    <>
      <PageHeader title="רשת השדכניות" text="חיפוש אצל שדכניות אחרות, עבור משודך מסוים שלך. רואים פרופיל אנונימי, ומבקשים היכרות." />
      <RequestLists {...requests} />
      <section className="mt-10">
        <h2 className="mb-3 text-2xl">חיפוש חדש</h2>
        {candidates.length === 0 ? (
          <p className="text-ink-soft">צריך קודם <Link href="/candidates/new" className="link">להוסיף משודך</Link>.</p>
        ) : (
          <form className="flex flex-wrap gap-2">
            <select key={selected?.id} name="for" required defaultValue={selected?.id ?? ""} aria-label="עבור מי לחפש" className="control min-w-56 max-w-md flex-1">
              <option value="" disabled>עבור מי לחפש?</option>
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
            </select>
            <button className="btn-primary">חיפוש</button>
          </form>
        )}
        {!allowed && <p role="alert" className="mt-4 text-danger">הגעת למכסת החיפושים לשעה הזאת. אפשר להמשיך עוד מעט.</p>}
        {results && selected && <NetworkResults results={results} onBehalfOf={{ id: selected.id, firstName: selected.firstName }} />}
      </section>
    </>
  );
};

export default NetworkPage;
