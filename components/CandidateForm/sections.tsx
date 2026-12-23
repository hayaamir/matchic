"use client";

import { useFieldArray } from "react-hook-form";
import { Plus, X } from "lucide-react";

import { genderOptions, maritalOptions, regionOptions, sectorOptions, shlichutOptions, styleOptions } from "@/lib/labels";
import { CheckField, ChoiceField, LongField, TextField } from "./fields";
import type { CandidateFormValues, SectionProps } from "./types";

const grid = "grid gap-5 sm:grid-cols-2";
const wide = "sm:col-span-2";

const Personal = ({ form }: SectionProps) => {
  return (
    <div className={grid}>
      <TextField form={form} name="firstName" label="שם פרטי" required autoComplete="off" />
      <TextField form={form} name="lastName" label="שם משפחה" required autoComplete="off" />
      <ChoiceField form={form} name="gender" label="גבר או אישה" options={genderOptions} required />
      <TextField form={form} name="dateOfBirth" label="תאריך לידה" type="date" required />
      <TextField form={form} name="phone" label="טלפון" type="tel" required autoComplete="off" />
      <TextField form={form} name="email" label="אימייל" type="email" autoComplete="off" />
    </div>
  );
};

const Home = ({ form }: SectionProps) => {
  const marital = form.watch("maritalStatus");
  return (
    <div className={grid}>
      <TextField form={form} name="city" label="עיר" />
      <TextField form={form} name="heightCm" label="גובה בס״מ" type="number" inputMode="numeric" placeholder="165" />
      <ChoiceField form={form} name="region" label="אזור" options={regionOptions} className={wide} />
      <ChoiceField form={form} name="maritalStatus" label="מצב משפחתי" options={maritalOptions} className={wide} />
      {(marital === "divorced" || marital === "widowed") && (
        <TextField form={form} name="childrenCount" label="מספר ילדים" type="number" inputMode="numeric" />
      )}
    </div>
  );
};

const Background = ({ form }: SectionProps) => {
  return (
    <div className={grid}>
      <ChoiceField form={form} name="sector" label="מגזר" options={sectorOptions} className={wide} required />
      <ChoiceField form={form} name="style" label="סגנון" options={styleOptions} className={wide} />
      <ChoiceField form={form} name="shlichut" label="שליחות" options={shlichutOptions} className={wide} />
      {form.watch("gender") === "male" && <CheckField form={form} name="isCohen" label="כהן" className="self-center" />}
      <TextField form={form} name="ethnicity" label="עדה" />
      <TextField form={form} name="languages" label="שפות" />
    </div>
  );
};

const Occupation = ({ form }: SectionProps) => {
  return (
    <div className={grid}>
      <TextField form={form} name="education" label="לימודים" hint="ישיבה, סמינר, תואר או תעודה" className={wide} />
      <TextField form={form} name="occupation" label="עיסוק" className={wide} />
      <LongField form={form} name="about" label="קצת על עצמי" hint="אופי, תחביבים, מה עושה לך טוב" className={wide} />
    </div>
  );
};

const Family = ({ form }: SectionProps) => {
  return (
    <div className={grid}>
      <TextField form={form} name="fatherName" label="שם האב" />
      <TextField form={form} name="fatherOccupation" label="עיסוק האב" />
      <TextField form={form} name="motherName" label="שם האם" />
      <TextField form={form} name="motherOccupation" label="עיסוק האם" />
      <TextField form={form} name="siblings" label="אחים ואחיות" className={wide} />
    </div>
  );
};

const LookingFor = ({ form }: SectionProps) => {
  return (
    <div className={grid}>
      <TextField form={form} name="prefAgeMin" label="מגיל" type="number" inputMode="numeric" />
      <TextField form={form} name="prefAgeMax" label="עד גיל" type="number" inputMode="numeric" />
      <TextField form={form} name="prefHeightMin" label="מגובה (ס״מ)" type="number" inputMode="numeric" />
      <TextField form={form} name="prefHeightMax" label="עד גובה (ס״מ)" type="number" inputMode="numeric" />
      <ChoiceField form={form} name="prefStyles" label="סגנון" options={styleOptions} className={wide} hint="אפשר לבחור כמה. בלי בחירה, הכול פתוח" />
      <ChoiceField form={form} name="prefShlichut" label="שליחות" options={shlichutOptions} className={wide} />
      <ChoiceField form={form} name="prefMarital" label="מצב משפחתי" options={maritalOptions} className={wide} />
      <ChoiceField form={form} name="prefRegions" label="אזורים" options={regionOptions} className={wide} />
      <ChoiceField form={form} name="prefSectors" label="מגזרים" options={sectorOptions} className={wide} />
      <LongField form={form} name="lookingFor" label="במילים שלי" hint="מה הכי חשוב, ועל מה לא מוותרים" className={wide} />
    </div>
  );
};

const References = ({ form }: SectionProps) => {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "references" });
  return (
    <div className="grid gap-5">
      {fields.map((field, i) => (
        <div key={field.id} className="grid gap-4 border-b pb-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-start">
          <TextField form={form} name={`references.${i}.name`} label="שם" />
          <TextField form={form} name={`references.${i}.phone`} label="טלפון" type="tel" />
          <TextField form={form} name={`references.${i}.relation`} label="מה הקשר?" placeholder="רב, חברה, שכנה" />
          <button type="button" onClick={() => remove(i)} aria-label={`הסרת איש קשר ${i + 1}`} className="btn-quiet sm:mt-7">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
      {fields.length < 6 && (
        <button type="button" onClick={() => append({ name: "", phone: "", relation: "" })} className="btn-line justify-self-start">
          <Plus size={18} aria-hidden="true" /> איש קשר לבירורים
        </button>
      )}
    </div>
  );
};

export type Section = {
  id: string;
  title: string;
  text?: string;
  fields: (keyof CandidateFormValues)[];
  Body: (props: SectionProps) => React.ReactNode;
};

export const sections: Section[] = [
  { id: "personal", title: "פרטים אישיים", fields: ["firstName", "lastName", "gender", "dateOfBirth", "phone", "email"], Body: Personal },
  { id: "home", title: "פרטים כלליים", fields: ["city", "heightCm", "region", "maritalStatus", "childrenCount"], Body: Home },
  { id: "background", title: "רקע", fields: ["sector", "style", "shlichut", "isCohen", "ethnicity", "languages"], Body: Background },
  { id: "occupation", title: "עיסוק ואופי", fields: ["education", "occupation", "about"], Body: Occupation },
  { id: "family", title: "ההורים והבית", fields: ["fatherName", "fatherOccupation", "motherName", "motherOccupation", "siblings"], Body: Family },
  { id: "looking", title: "מה מחפשים", fields: ["prefAgeMin", "prefAgeMax", "prefHeightMin", "prefHeightMax", "prefStyles", "prefShlichut", "prefMarital", "prefRegions", "prefSectors", "lookingFor"], Body: LookingFor },
  { id: "references", title: "אנשי קשר לבירורים", text: "אנשים שמכירים היטב ואפשר להתקשר אליהם.", fields: ["references"], Body: References },
];
