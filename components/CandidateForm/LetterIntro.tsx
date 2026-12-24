import { Lock } from "lucide-react";

import { Still } from "@/components/ui/Still";

type LetterIntroProps = { matchmaker: string; steps: number; headingClassName?: string; onStart?: () => void };

// The questionnaire opens like a personal letter from the matchmaker, not like a website.
export const LetterIntro = ({ matchmaker, steps, headingClassName = "text-5xl sm:text-7xl", onStart }: LetterIntroProps) => {
  return (
    <div>
      <Still name="letter" className="-ms-2 mb-7 h-auto w-3/5 max-w-72" />
      <p className="font-semibold">אישי, מאת {matchmaker}</p>
      <h1 className={`display mt-3 ${headingClassName}`}>כמה שאלות, כדי להכיר באמת</h1>
      <p className="mt-5 text-lg">
        כדי שאוכל לחשוב על הצעה שמתאימה בדיוק, חשוב לי לדעת קצת יותר. {steps} שלבים קצרים, ורוב השאלות לא חובה.
      </p>
      <p className="mt-4 flex items-start gap-2.5">
        <Lock size={17} aria-hidden="true" className="mt-1 shrink-0" /> התשובות מגיעות ישר אל {matchmaker}.
      </p>
      <button type="button" onClick={onStart} className="btn-primary mt-7 min-h-13 w-full text-lg sm:w-auto sm:px-12">מתחילים</button>
    </div>
  );
};
