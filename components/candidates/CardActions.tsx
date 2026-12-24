"use client";

import { Check, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";

import { patchCandidateAction } from "@/lib/actions/candidates.actions";
import { useAction } from "@/components/ui/useAction";

export const ShareButton = ({ text }: { text: string }) => {
  return (
    <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="btn-line" title="בלי שם משפחה, טלפון והערות">
      <Share2 size={17} aria-hidden="true" /> שליחה בוואטסאפ
    </a>
  );
};

export const PrintButton = () => {
  return (
    <button type="button" className="btn-line" onClick={() => window.print()}>
      <Printer size={17} aria-hidden="true" /> הדפסה או PDF
    </button>
  );
};

export const ReviewBanner = ({ id }: { id: string }) => {
  const { isPending, run } = useAction();
  return (
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-soft px-5 py-4">
      <p>הכרטיס הגיע משאלון. כדאי לעבור על הפרטים לפני שמציעים.</p>
      <button type="button" className="btn-primary" disabled={isPending} onClick={() => run(() => patchCandidateAction(id, { needsReview: false }), () => toast.success("הכרטיס אושר"))}>
        <Check size={18} aria-hidden="true" /> עברתי, הכול תקין
      </button>
    </div>
  );
};
