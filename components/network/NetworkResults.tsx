"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import { labelOf, regionOptions, sectorOptions, styleOptions } from "@/lib/labels";
import { requestShareAction } from "@/lib/actions/network.actions";
import type { NetworkResult } from "@/lib/dal/network/searchNetwork.dal";
import { MatchReasons } from "@/components/matches/MatchReasons";
import { Badge } from "@/components/ui/Badge";
import { Field } from "@/components/ui/Field";
import { useAction } from "@/components/ui/useAction";

type NetworkResultsProps = { results: NetworkResult[]; onBehalfOf: { id: string; firstName: string } };

export const NetworkResults = ({ results, onBehalfOf }: NetworkResultsProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const { isPending, run } = useAction();

  if (results.length === 0)
    return <p className="mt-6 rounded-2xl bg-paper p-6 text-ink-soft">אין כרגע ברשת התאמה טובה ל{onBehalfOf.firstName}. כדאי לנסות שוב כשיצטרפו עוד משודכים.</p>;

  return (
    <>
      <ul className="mt-6 divide-y border-y">
        {results.map((r) => (
          <li key={r.id} className="grid items-start gap-3 py-5 md:grid-cols-[1fr_1.3fr_auto]">
            <div>
              <p className="text-lg font-bold">{r.gender === "male" ? "בן" : "בת"} {r.age}{r.region && `, ${labelOf(regionOptions, r.region)}`}</p>
              <p className="text-ink-soft">{[labelOf(sectorOptions, r.sector), labelOf(styleOptions, r.style)].filter(Boolean).join(" · ")}</p>
            </div>
            <MatchReasons criteria={r.criteria} />
            <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-2">
              <span className="text-3xl font-display font-bold">{r.score}%</span>
              {r.requestStatus ? (
                <Badge tone={r.requestStatus === "declined" ? "gray" : "amber"}>{r.requestStatus === "declined" ? "לא אושר" : "הבקשה נשלחה"}</Badge>
              ) : (
                <button type="button" className="btn-primary" onClick={() => { setTarget(r.id); dialog.current?.showModal(); }}>בקשת היכרות</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label="בקשת היכרות" className="w-[min(92vw,30rem)] rounded-2xl p-6 text-start text-ink">
        <h2 className="text-2xl">בקשת היכרות</h2>
        <p className="mt-2 text-ink-soft">
          כדי שתוכל להחליט, השדכנית השנייה תראה את הפרופיל של {onBehalfOf.firstName}: שם פרטי, גיל, עיר, רקע ומה מחפשים. בלי שם
          משפחה, טלפון, בירורים ותמונות. אם תאשר, הפרופיל המלא ייפתח לשתיכן ותיפתח הצעה משותפת.
        </p>
        <Field label="הודעה (לא חובה)" className="mt-5">
          {(c) => <textarea {...c} rows={3} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} className="control" />}
        </Field>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className="btn-primary"
            disabled={isPending}
            onClick={() => target && run(() => requestShareAction({ candidateId: target, onBehalfOfId: onBehalfOf.id, message }), () => {
              dialog.current?.close();
              setMessage("");
              toast.success("הבקשה נשלחה. נעדכן אותך כשתהיה תשובה");
            })}
          >
            שליחת הבקשה
          </button>
          <button type="button" className="btn-quiet" onClick={() => dialog.current?.close()}>ביטול</button>
        </div>
      </dialog>
    </>
  );
};
