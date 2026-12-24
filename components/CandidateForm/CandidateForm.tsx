"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { statusOptions } from "@/lib/labels";
import { parseResume } from "@/lib/parseResume";
import { checkDuplicateAction, saveCandidateAction } from "@/lib/actions/candidates.actions";
import type { CandidateDetails } from "@/lib/dal/candidates/getCandidate.dal";
import { Field } from "@/components/ui/Field";
import { useAction } from "@/components/ui/useAction";
import { CheckField, ChoiceField, LongField } from "./fields";
import { sections } from "./sections";
import { toFormValues } from "./types";
import type { CandidateFormValues } from "./types";
import { useCandidateForm } from "./useCandidateForm";

type CandidateFormProps = { candidate?: CandidateDetails };

export const CandidateForm = ({ candidate }: CandidateFormProps) => {
  const router = useRouter();
  const form = useCandidateForm("matchmaker", toFormValues(candidate));
  const { isPending, run } = useAction();
  const [pasted, setPasted] = useState("");
  const [tagsText, setTagsText] = useState(candidate?.tags.join(", ") ?? "");
  const [duplicate, setDuplicate] = useState<{ id: string; firstName: string; lastName: string } | null>(null);

  const fillFromText = () => {
    const found = Object.entries(parseResume(pasted));
    if (found.length === 0) return toast.error("לא זיהינו פרטים בטקסט. כדאי שכל שורה תהיה בצורה ״שם: שירה״");
    for (const [name, value] of found)
      form.setValue(name as keyof CandidateFormValues, String(value), { shouldDirty: true });
    toast.success(`מילאנו ${found.length} שדות. כדאי לעבור ולוודא`);
    setPasted("");
  };

  const checkPhone = async () => {
    const phone = form.getValues("phone");
    setDuplicate(phone ? await checkDuplicateAction(phone, candidate?.id).catch(() => null) : null);
  };

  const submit = form.handleSubmit(
    (values) => {
      const { consent: _consent, ...data } = values;
      const tags = tagsText.split(",").map((t) => t.trim()).filter(Boolean);
      run(() => saveCandidateAction(candidate?.id ?? null, { ...data, tags }), (result) => {
        toast.success("הכרטיס נשמר");
        router.push(`/candidates/${result.id}`);
      });
    },
    () => toast.error("יש שדות שצריך לתקן")
  );

  return (
    <form onSubmit={submit} noValidate>
      {!candidate && (
        <details className="mb-8 rounded-2xl bg-accent-soft p-5">
          <summary className="font-medium text-accent-deep">קיבלת כרטיס בוואטסאפ? אפשר להדביק אותו כאן</summary>
          <textarea value={pasted} onChange={(e) => setPasted(e.target.value)} rows={6} aria-label="טקסט הכרטיס" placeholder={"שם: שירה לוי\nתאריך לידה: 4.3.2002\nגובה: 1.65"} className="control mt-4" />
          <button type="button" className="btn-primary mt-3" disabled={!pasted.trim()} onClick={fillFromText}>מילוי הטופס</button>
          <p className="mt-2 text-sm text-ink-soft">הטקסט מפוענח כאן בדפדפן ולא נשלח לשום מקום.</p>
        </details>
      )}

      {sections.map(({ id, title, text, Body }) => (
        <section key={id} aria-labelledby={`s-${id}`} className="grid grid-cols-1 gap-5 border-t py-9 first-of-type:border-0 first-of-type:pt-0 lg:grid-cols-[14rem_1fr] lg:gap-10">
          <div>
            <h2 id={`s-${id}`} className="text-2xl">{title}</h2>
            {text && <p className="mt-1 text-[15px] text-ink-soft">{text}</p>}
          </div>
          <div onBlur={id === "personal" ? (e) => (e.target as HTMLInputElement).name === "phone" && checkPhone() : undefined}>
            {id === "personal" && duplicate && (
              <p role="status" className="mb-5 rounded-xl bg-accent-soft px-4 py-3 text-[15px]">
                הטלפון הזה כבר רשום אצלך אצל{" "}
                <Link href={`/candidates/${duplicate.id}`} className="link">{duplicate.firstName} {duplicate.lastName}</Link>. אם זה טלפון של הורה, אפשר להמשיך.
              </p>
            )}
            <Body form={form} />
          </div>
        </section>
      ))}

      <section aria-labelledby="s-internal" className="grid grid-cols-1 gap-5 border-t py-9 lg:grid-cols-[14rem_1fr] lg:gap-10">
        <div>
          <h2 id="s-internal" className="text-2xl">רק בשבילך</h2>
          <p className="mt-1 text-[15px] text-ink-soft">המשודך ושדכניות אחרות לא רואים את ההערות והתגיות.</p>
        </div>
        <div className="grid gap-5">
          <ChoiceField form={form} name="status" label="סטטוס" options={statusOptions} required />
          <LongField form={form} name="privateNotes" label="הערות פרטיות" />
          <Field label="תגיות" hint="מופרדות בפסיק, למשל: דחוף, משפחה מוכרת">
            {(c) => <input {...c} value={tagsText} onChange={(e) => setTagsText(e.target.value)} className="control" />}
          </Field>
          <CheckField form={form} name="networkVisible" label="לאפשר לשדכניות אחרות למצוא את הכרטיס בחיפוש" hint="הן יראו רק גיל, אזור, סגנון ומגזר. סמני רק אם המשודך הסכים." />
        </div>
      </section>

      <div className="sticky bottom-16 z-10 -mx-4 flex gap-2 border-t bg-white px-4 py-3 lg:bottom-0">
        <button className="btn-primary px-8" disabled={isPending}>{isPending ? "שומרת…" : "שמירת הכרטיס"}</button>
        <Link href={candidate ? `/candidates/${candidate.id}` : "/candidates"} className="btn-quiet">ביטול</Link>
      </div>
    </form>
  );
};
