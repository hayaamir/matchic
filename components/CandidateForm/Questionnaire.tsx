"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import { markOpenedAction, submitQuestionnaireAction } from "@/lib/actions/questionnaires.actions";
import { Still } from "@/components/ui/Still";
import { useAction } from "@/components/ui/useAction";
import { CheckField } from "./fields";
import { LetterIntro } from "./LetterIntro";
import { sections } from "./sections";
import { toFormValues } from "./types";
import { useCandidateForm } from "./useCandidateForm";

type QuestionnaireProps = { token: string; matchmaker: string };
type Photo = { file: File; url: string };

// The opening letter, before the first step.
const intro = -1;

export const Questionnaire = ({ token, matchmaker }: QuestionnaireProps) => {
  const draftKey = `matchic-q-${token}`;
  const form = useCandidateForm("questionnaire", toFormValues());
  const { isPending, run } = useAction();
  const [step, setStep] = useState(intro);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const isLast = step === sections.length;

  // The draft lives in this tab only, so a refresh is safe and a shared computer stays clean.
  useEffect(() => {
    try {
      const draft = sessionStorage.getItem(draftKey);
      if (draft) {
        form.reset({ ...toFormValues(), ...JSON.parse(draft), consent: false });
        setStep(0);
      }
    } catch {}
    const subscription = form.watch((values) => {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(values));
      } catch {}
    });
    return () => subscription.unsubscribe();
  }, [draftKey, form]);

  useEffect(() => {
    void markOpenedAction(token).catch(() => {});
  }, [token]);

  const go = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      heading.current?.focus();
    });
  };

  const next = async () => {
    if (await form.trigger(sections[step].fields, { shouldFocus: true })) go(step + 1);
  };

  const addPhotos = async (files: FileList | null) => {
    for (const file of Array.from(files ?? []).slice(0, 3 - photos.length)) {
      try {
        const small = await shrinkPhoto(file);
        setPhotos((p) => (p.length < 3 ? [...p, { file: small, url: URL.createObjectURL(small) }] : p));
      } catch {
        toast.error("לא הצלחנו לקרוא את התמונה. נסו קובץ JPG או PNG");
      }
    }
  };

  const submit = form.handleSubmit(
    (values) => {
      const data = new FormData();
      data.append("token", token);
      data.append("answers", JSON.stringify(values));
      photos.forEach((p) => data.append("photo", p.file));
      run(() => submitQuestionnaireAction(data), () => {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {}
        toast.dismiss();
        setDone(true);
      });
    },
    (errors) => {
      const broken = sections.findIndex((s) => s.fields.some((f) => errors[f]));
      if (broken >= 0) go(broken);
      toast.error("יש שדות שצריך לתקן");
    }
  );

  if (done)
    return (
      <div role="status" className="m-auto flex max-w-lg flex-col items-center px-6 py-16 text-center">
        <Still name="letter" className="h-auto w-56" />
        <h1 className="mt-8 display text-5xl sm:text-6xl">תודה, השאלון נשלח</h1>
        <p className="mt-3 text-lg text-ink-soft">{matchmaker} תעבור עליו ותחזור אליכם. שיהיה בשעה טובה!</p>
      </div>
    );

  if (step === intro)
    return (
      <div className="flex flex-1 bg-apricot">
        <div className="m-auto w-full max-w-xl px-6 py-10">
          <LetterIntro matchmaker={matchmaker} steps={sections.length + 1} onStart={() => go(0)} />
        </div>
      </div>
    );

  const current = sections[step];
  return (
    <form
      method="post"
      noValidate
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (isLast) void submit();
        else void next();
      }}
    >
      <progress value={step + 1} max={sections.length + 1} aria-label="התקדמות בשאלון" className="block h-2 w-full [&::-moz-progress-bar]:bg-wine [&::-webkit-progress-bar]:bg-accent-tint [&::-webkit-progress-value]:bg-wine [&::-webkit-progress-value]:transition-all" />
      <div className="mx-auto w-full max-w-xl flex-1 px-6 pt-10 pb-12 sm:pt-16">
      <p className="text-[15px] text-ink-soft">שלב {step + 1} מתוך {sections.length + 1}</p>
      <h1 ref={heading} tabIndex={-1} className="mt-2 mb-2 display text-5xl outline-none sm:text-6xl">{isLast ? "תמונות ושליחה" : current.title}</h1>
      {step === 0 && <p className="mb-6 text-ink-soft">השאלון מגיע רק אל {matchmaker}. חובה למלא רק את השדות שמסומנים בכוכבית.</p>}
      {!isLast && current.text && <p className="mb-6 text-ink-soft">{current.text}</p>}

      <div className="mt-6">
        {!isLast && <current.Body form={form} />}
        {isLast && (
          <div className="grid gap-8">
            <div>
              <p className="mb-3 text-ink-soft">עד 3 תמונות, לא חובה. רק השדכנית תראה אותן, וגם שדכנית נוספת אם תאושר היכרות.</p>
              <div className="flex flex-wrap gap-3">
                {photos.map((photo, i) => (
                  <div key={photo.url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={`תמונה ${i + 1}`} className="size-28 rounded-2xl object-cover" />
                    <button type="button" aria-label={`הסרת תמונה ${i + 1}`} onClick={() => { URL.revokeObjectURL(photo.url); setPhotos((p) => p.filter((x) => x !== photo)); }} className="absolute -end-2 -top-2 flex size-8 items-center justify-center rounded-full bg-ink text-white">
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                ))}
                {photos.length < 3 && (
                  <label className="flex size-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-accent text-sm text-accent-deep has-focus-visible:outline-2">
                    <ImagePlus size={22} aria-hidden="true" /> הוספה
                    <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
                  </label>
                )}
              </div>
            </div>
            <CheckField form={form} name="consent" label={`אני מעל גיל 18, והפרטים נמסרים בהסכמתי כדי ש${matchmaker} תחפש לי שידוך`} />
            <p className="text-[15px] text-ink-soft">
              כדי למצוא התאמה, {matchmaker} עשויה לשתף פרופיל עם שדכניות נוספות במערכת. פרטי הקשר נפתחים להן רק באישורה.
              אפשר לבקש ממנה בכל עת לתקן או למחוק את הפרטים. <Link href="/privacy" target="_blank" className="link">מדיניות הפרטיות</Link>
            </p>
          </div>
        )}
      </div>

      </div>
      <div className="sticky bottom-0 border-t bg-page pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2 px-6 py-3">
          <button className="btn-primary min-h-13 flex-1 text-lg sm:flex-none sm:px-12" disabled={isPending}>{isPending ? "שולחים…" : isLast ? "שליחת השאלון" : "המשך"}</button>
          <button type="button" className="btn-quiet min-h-13" onClick={() => go(step - 1)}>חזרה</button>
        </div>
      </div>
    </form>
  );
};
