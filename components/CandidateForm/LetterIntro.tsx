import { Lock } from "lucide-react";

type LetterIntroProps = { matchmaker: string; steps: number; headingClassName?: string; onStart?: () => void };

// The questionnaire opens like a personal letter from the matchmaker, not like a website.
export const LetterIntro = ({ matchmaker, steps, headingClassName = "text-[2.6rem] sm:text-6xl", onStart }: LetterIntroProps) => {
  return (
    <div>
      <p className="text-ink-soft">אישי, מאת {matchmaker}</p>
      <h1 className={`mt-5 font-letter leading-[1.15] font-light ${headingClassName}`}>כמה שאלות, כדי להכיר באמת</h1>
      <p className="mt-6 text-lg leading-relaxed text-ink-soft">
        כדי שאוכל לחשוב על הצעה שמתאימה בדיוק, חשוב לי לדעת קצת יותר. {steps} שלבים קצרים, ורוב השאלות לא חובה.
      </p>
      <p className="mt-6 flex items-start gap-2.5 text-[15px] text-ink-soft">
        <Lock size={17} aria-hidden="true" className="mt-1 shrink-0 text-accent-deep" /> התשובות מגיעות ישר אל {matchmaker}.
      </p>
      <button type="button" onClick={onStart} className="btn-rose mt-9 min-h-13 w-full text-lg sm:w-auto sm:px-12">מתחילים</button>
    </div>
  );
};
