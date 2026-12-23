"use client";

import { useState } from "react";
import { Lock, LockOpen } from "lucide-react";

import { cn } from "@/lib/utils";
import { Portrait } from "@/components/ui/Portrait";

const open = [
  ["גיל", "24"],
  ["אזור", "חיפה והקריות"],
  ["סגנון", "חסידי ופתוח"],
];
const locked = [
  ["שם", "רחלי לדוגמה"],
  ["טלפון", "050-0000000"],
  ["משפחה", "שלישית מתוך שבעה"],
];

export const PrivacyReveal = () => {
  const [approved, setApproved] = useState(false);

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="rounded-3xl bg-white p-6 shadow-[0_30px_70px_-34px_rgb(70_40_60/0.35)] sm:p-8">
        <div className="flex items-center justify-between">
          <Portrait name={approved ? "רחלי" : "?"} gender="female" className="size-20 text-4xl" />
          <span className={cn("inline-flex items-center gap-1.5 text-[15px] font-medium", approved ? "text-sage" : "text-accent-deep")}>
            {approved ? <LockOpen size={17} aria-hidden="true" /> : <Lock size={17} aria-hidden="true" />}
            {approved ? "אישרת, הפרטים נפתחו" : "מה ששדכנית אחרת רואה"}
          </span>
        </div>
        <dl className="mt-5 space-y-3">
          {open.map(([label, value]) => (
            <div key={label} className="flex gap-4"><dt className="w-20 text-ink-muted">{label}</dt><dd className="font-medium">{value}</dd></div>
          ))}
          {locked.map(([label, value]) => (
            <div key={label} className="flex items-center gap-4">
              <dt className="w-20 text-ink-muted">{label}</dt>
              <dd className="font-medium">
                {approved ? <span className="pop inline-block"><bdi>{value}</bdi></span> : <><span className="block h-4 w-36 rounded-full bg-accent-tint" /><span className="sr-only">נעול</span></>}
              </dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => setApproved((a) => !a)} className={cn("mt-6 w-full", approved ? "btn-line" : "btn-rose")}>
          {approved ? "לנעול בחזרה" : "לאשר היכרות"}
        </button>
      </div>
    </div>
  );
};
