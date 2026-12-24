"use client";

import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { labelOf, regionOptions } from "@/lib/labels";
import { ageFrom, relativeDay } from "@/lib/dates";
import { answerShareAction, revokeShareAction } from "@/lib/actions/network.actions";
import type { getShareRequests } from "@/lib/dal/network/getShareRequests.dal";
import { Badge } from "@/components/ui/Badge";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useAction } from "@/components/ui/useAction";

type RequestListsProps = Awaited<ReturnType<typeof getShareRequests>>;

const statuses = {
  pending: <Badge tone="amber">ממתין לתשובה</Badge>,
  approved: <Badge tone="sage">אושר</Badge>,
  declined: <Badge tone="gray">לא אושר</Badge>,
};

export const RequestLists = ({ incoming, outgoing }: RequestListsProps) => {
  const router = useRouter();
  const { isPending, run } = useAction();
  const waiting = incoming.filter((r) => r.status === "pending");
  const shared = incoming.filter((r) => r.status === "approved");
  const revokeButton = (id: string) => (
    <ConfirmButton
      title="לסגור את הגישה?"
      text="הפרופיל המלא, הטלפון והתמונות ייסגרו לשתיכן. ההצעה המשותפת והיומן שלה נשארים, ואפשר לשלוח בקשה חדשה בהמשך."
      confirmLabel="סגירת הגישה"
      className="btn-quiet"
      onConfirm={() => run(() => revokeShareAction(id), () => toast.success("הגישה נסגרה"))}
    >
      סגירת הגישה
    </ConfirmButton>
  );

  return (
    <>
      {waiting.length > 0 && (
        <section>
          <h2 className="mb-3 text-2xl">מחכות לתשובה שלך</h2>
          <ul className="space-y-4">
            {waiting.map((r) => (
              <li key={r.id} className="rounded-2xl bg-accent-soft p-5">
                <p className="text-lg">
                  <b>{r.requester.name}</b>{r.requester.city && ` מ${r.requester.city}`} מבקשת היכרות בין{" "}
                  <Link href={`/candidates/${r.candidate.id}`} className="link">{r.candidate.firstName} {r.candidate.lastName}</Link> לבין{" "}
                  <Link href={`/candidates/${r.onBehalfOf.id}`} className="link">{r.onBehalfOf.firstName}, {ageFrom(r.onBehalfOf.dateOfBirth)}</Link>
                </p>
                {r.message && <p className="mt-2 break-words whitespace-pre-line">״{r.message}״</p>}
                <p className="mt-2 text-[15px] text-ink-soft">באישור, הפרופיל המלא של {r.candidate.firstName} ייפתח ל{r.requester.name}, כולל טלפון ותמונות. ההערות הפרטיות שלך יישארו אצלך.</p>
                <div className="mt-4 flex gap-2">
                  <button type="button" className="btn-primary" disabled={isPending} onClick={() => run(() => answerShareAction(r.id, true), (res) => { toast.success("אושר. נפתחה הצעה משותפת"); if (res.id) router.push(`/matches/${res.id}`); })}>אישור ופתיחת הצעה</button>
                  <button type="button" className="btn-line" disabled={isPending} onClick={() => run(() => answerShareAction(r.id, false), () => toast.success("התשובה נשלחה"))}>לא מתאים</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {shared.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl">מי רואה את המשודכים שלך</h2>
          <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
            {shared.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
                <span>
                  {r.requester.name} רואה את <Link href={`/candidates/${r.candidate.id}`} className="link">{r.candidate.firstName} {r.candidate.lastName}</Link>, עבור {r.onBehalfOf.firstName}
                </span>
                {revokeButton(r.id)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {outgoing.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-2xl">בקשות ששלחת</h2>
          <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
            {outgoing.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  {r.onBehalfOf.firstName} {r.onBehalfOf.lastName} עם{" "}
                  {r.target.id ? <Link href={`/candidates/${r.target.id}`} className="link">{r.target.name}, {r.target.age}</Link> : `פרופיל אנונימי, גיל ${r.target.age}${r.target.region ? `, ${labelOf(regionOptions, r.target.region)}` : ""}`}
                </span>
                <span className="flex items-center gap-3 text-sm text-ink-muted">{relativeDay(r.createdAt)} {statuses[r.status]} {r.status === "approved" && revokeButton(r.id)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};
