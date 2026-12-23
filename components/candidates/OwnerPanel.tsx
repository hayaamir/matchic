"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { statusOptions } from "@/lib/labels";
import type { CandidateStatus } from "@/lib/schema";
import { deleteCandidateAction, patchCandidateAction } from "@/lib/actions/candidates.actions";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Field } from "@/components/ui/Field";
import { useAction } from "@/components/ui/useAction";

type OwnerPanelProps = {
  id: string; status: CandidateStatus; privateNotes: string | null; networkVisible: boolean; tags: string[];
};

export const OwnerPanel = ({ id, status, privateNotes, networkVisible, tags }: OwnerPanelProps) => {
  const router = useRouter();
  const [notes, setNotes] = useState(privateNotes ?? "");
  const { isPending, run } = useAction();
  const save = (patch: Record<string, unknown>) => run(() => patchCandidateAction(id, patch), () => toast.success("נשמר"));

  return (
    <aside className="no-print grid content-start gap-5 self-start rounded-2xl bg-paper p-5">
      <Field label="סטטוס">
        {(c) => (
          <select {...c} value={status} disabled={isPending} onChange={(e) => save({ status: e.target.value })} className="control">
            {statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
      </Field>
      <div>
        <Field label="הערות פרטיות" hint="רק את רואה אותן">
          {(c) => <textarea {...c} rows={5} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} className="control" />}
        </Field>
        {notes !== (privateNotes ?? "") && (
          <button type="button" className="btn-primary mt-2" disabled={isPending} onClick={() => save({ privateNotes: notes || null })}>שמירת ההערות</button>
        )}
      </div>
      {tags.length > 0 && <p className="flex flex-wrap gap-1.5">{tags.map((t) => <span key={t} className="chip bg-white">{t}</span>)}</p>}
      <label className="flex items-start gap-2.5">
        <input type="checkbox" checked={networkVisible} disabled={isPending} onChange={(e) => save({ networkVisible: e.target.checked })} className="mt-1 size-5 shrink-0 accent-accent-deep" />
        <span>
          פתוח לחיפוש של שדכניות
          <span className="block text-sm text-ink-muted">בחיפוש רואים רק גיל, אזור, סגנון ומגזר</span>
        </span>
      </label>
      <ConfirmButton
        title="למחוק את הכרטיס?"
        text="הפרטים, התמונות וכל ההצעות של המשודך יימחקו. אי אפשר לשחזר. אם זו רק הפסקה, עדיף לשנות סטטוס."
        confirmLabel="מחיקה לצמיתות"
        onConfirm={() => run(() => deleteCandidateAction(id), () => { toast.success("הכרטיס נמחק"); router.replace("/candidates"); })}
        className="btn-quiet justify-self-start text-danger hover:text-danger"
      >
        <Trash2 size={17} aria-hidden="true" /> מחיקת הכרטיס
      </ConfirmButton>
    </aside>
  );
};
