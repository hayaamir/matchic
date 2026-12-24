"use client";

import { useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { relativeDay } from "@/lib/dates";
import { createQuestionnaireAction, deleteQuestionnaireAction } from "@/lib/actions/questionnaires.actions";
import { Badge } from "@/components/ui/Badge";
import { useAction } from "@/components/ui/useAction";

type QuestionnaireLink = {
  id: string; token: string; label: string | null; expired: boolean; openedAt: Date | null;
  submittedAt: Date | null; createdAt: Date;
  candidate: { id: string; firstName: string; lastName: string } | null;
};
type LinkListProps = { links: QuestionnaireLink[] };

const urlOf = (token: string) => `${window.location.origin}/he/q/${token}`;

const copy = async (token: string) => {
  try {
    await navigator.clipboard.writeText(urlOf(token));
    toast.success("הקישור הועתק");
  } catch {
    toast.error("ההעתקה נחסמה בדפדפן. אפשר לשלוח בוואטסאפ");
  }
};

const sendOnWhatsApp = (token: string, label: string | null) => {
  const text = `שלום${label ? ` ${label}` : ""}, כדי שאוכל לחפש לך הצעה מתאימה, אשמח שתמלא/י שאלון קצר. הוא אישי ומגיע רק אליי:\n${urlOf(token)}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
};

export const LinkList = ({ links }: LinkListProps) => {
  const [label, setLabel] = useState("");
  const { isPending, run } = useAction();

  const stateOf = (l: QuestionnaireLink) => {
    if (l.submittedAt) return <Badge tone="sage">מולא</Badge>;
    if (l.expired) return <Badge tone="gray">פג תוקף</Badge>;
    return l.openedAt ? <Badge tone="amber">נפתח, עוד לא נשלח</Badge> : <Badge tone="rose">ממתין</Badge>;
  };

  return (
    <>
      <form
        className="mb-8 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => createQuestionnaireAction(label), () => {
            setLabel("");
            toast.success("הקישור מוכן לשליחה");
          });
        }}
      >
        <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} aria-label="למי הקישור" placeholder="למי הקישור? למשל: שירה" className="control min-w-48 flex-1" />
        <button className="btn-primary" disabled={isPending}>יצירת קישור</button>
      </form>

      {links.length === 0 && <p className="text-ink-soft">עוד לא יצרת קישורים.</p>}
      <ul className="divide-y">
        {links.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
            <div className="min-w-40 flex-1">
              <p className="font-medium">
                {l.candidate ? <Link href={`/candidates/${l.candidate.id}`} className="link">{l.candidate.firstName} {l.candidate.lastName}</Link> : l.label ?? "קישור ללא שם"}
              </p>
              <p className="text-sm text-ink-muted">נוצר: {relativeDay(l.createdAt)}</p>
            </div>
            {stateOf(l)}
            {!l.submittedAt && (
              <div className="flex gap-1">
                {!l.expired && (
                  <>
                    <button type="button" className="btn-line" onClick={() => sendOnWhatsApp(l.token, l.label)}>{l.openedAt ? "תזכורת בוואטסאפ" : "שליחה בוואטסאפ"}</button>
                    <button type="button" className="btn-quiet" onClick={() => copy(l.token)}><Copy size={17} aria-hidden="true" /> העתקה</button>
                  </>
                )}
                <button type="button" className="btn-quiet" disabled={isPending} aria-label={`ביטול הקישור ${l.label ?? ""}`} onClick={() => run(() => deleteQuestionnaireAction(l.id))}>
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
};
