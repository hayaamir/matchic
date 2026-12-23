"use client";

import { useRef } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { stageOptions } from "@/lib/labels";
import type { MatchStage } from "@/lib/schema";
import { deleteMatchAction, moveMatchAction } from "@/lib/actions/matches.actions";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useAction } from "@/components/ui/useAction";

type StageControlProps = { id: string; stage: MatchStage; closeReason: string | null };

const reasons = ["הוא לא מעוניין", "היא לא מעוניינת", "עלה בבירורים", "אחרי פגישות", "פער בציפיות", "נסגר עם מישהו אחר"];

export const StageControl = ({ id, stage, closeReason }: StageControlProps) => {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const { isPending, run } = useAction();
  const steps = stageOptions.filter((s) => s.value !== "declined");

  const move = (next: MatchStage, reason?: string) =>
    run(() => moveMatchAction({ id, stage: next, closeReason: reason }), () => {
      dialog.current?.close();
      toast.success(next === "engaged" ? "מזל טוב! בשעה טובה ומוצלחת" : "ההצעה עודכנה");
    });

  return (
    <div className="flex flex-col items-center gap-3">
      <div role="group" aria-label="שלב ההצעה" className="flex flex-wrap justify-center gap-1.5">
        {steps.map((s) => (
          <button
            key={s.value}
            type="button"
            aria-pressed={stage === s.value}
            disabled={isPending || stage === s.value}
            onClick={() => move(s.value)}
            className={cn("min-h-11 rounded-full border px-4 text-[15px] font-medium", stage === s.value ? "border-accent-deep bg-accent-deep text-white" : "bg-white hover:border-accent hover:bg-accent-soft")}
          >
            {s.label}
          </button>
        ))}
      </div>
      {stage === "declined" ? (
        <p className="text-ink-soft">ההצעה ירדה מהפרק{closeReason && `: ${closeReason}`}. בחירת שלב תפתח אותה מחדש.</p>
      ) : (
        <div className="flex flex-wrap justify-center">
          <button type="button" className="btn-quiet" onClick={() => dialog.current?.showModal()}>ההצעה ירדה מהפרק</button>
          {stage === "idea" && (
            <ConfirmButton title="למחוק את הרעיון?" text="ההצעה והיומן שלה יימחקו, והזוג יוכל להופיע שוב בהתאמות." confirmLabel="מחיקה" className="btn-quiet" onConfirm={() => run(() => deleteMatchAction(id), () => router.replace("/matches"))}>
              מחיקה
            </ConfirmButton>
          )}
        </div>
      )}
      <dialog ref={dialog} aria-label="למה ההצעה ירדה?" className="w-[min(92vw,28rem)] rounded-2xl p-6 text-start text-ink">
        <h2 className="text-2xl">למה ההצעה ירדה?</h2>
        <p className="mt-1 text-ink-soft">זה יעזור לך להבין אחר כך מה לא עובד.</p>
        <div className="mt-5 grid gap-2">
          {reasons.map((r) => <button key={r} type="button" className="btn-line justify-start" disabled={isPending} onClick={() => move("declined", r)}>{r}</button>)}
          <button type="button" className="btn-quiet" onClick={() => dialog.current?.close()}>ביטול</button>
        </div>
      </dialog>
    </div>
  );
};
