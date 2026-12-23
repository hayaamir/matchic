"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft } from "lucide-react";

import { ageFrom } from "@/lib/dates";
import { labelOf, maritalLabel, sectorOptions } from "@/lib/labels";
import { parseResume } from "@/lib/parseResume";
import { Portrait } from "@/components/ui/Portrait";
import { exampleCard } from "./examples";

// Uses the same reader as "paste a card" inside the product.
export const PasteDemo = () => {
  const [text, setText] = useState(exampleCard);
  const [card, setCard] = useState<ReturnType<typeof parseResume> | null>(null);
  const rows: [string, string | number | undefined][] = card
    ? [
        ["גיל", ageFrom(card.dateOfBirth) ?? undefined],
        ["מצב משפחתי", maritalLabel(card.maritalStatus, card.gender ?? "female")],
        ["עיר", card.city],
        ["מגזר", labelOf(sectorOptions, card.sector)],
        ["גובה", card.heightCm && `${card.heightCm} ס"מ`],
        ["לימודים", card.education],
        ["עיסוק", card.occupation],
        ["מה מחפשים", card.lookingFor],
        ["טלפון", card.phone],
      ]
    : [];
  const filled = rows.filter(([, value]) => value);

  return (
    <div className="grid items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
      <label className="block">
        <span className="mb-2 block text-[15px] text-ink-soft">ההודעה, כמו שהיא הגיעה בוואטסאפ</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          rows={11}
          className="w-full resize-none rounded-3xl rounded-ss-md border-0 bg-[#eaf3e6] p-5 leading-7 text-ink focus:outline-2 focus:outline-sage"
        />
      </label>
      <button type="button" className="btn-primary justify-self-center px-6" onClick={() => setCard(parseResume(text))}>
        לסדר לכרטיס
        <ArrowLeft size={18} className="max-lg:hidden" aria-hidden="true" />
        <ArrowDown size={18} className="lg:hidden" aria-hidden="true" />
      </button>
      <div aria-live="polite" className="min-h-88 rounded-3xl border bg-white p-6">
        {card ? (
          <>
            <div className="pop flex items-center gap-4">
              <Portrait name={card.firstName ?? "?"} gender={card.gender ?? "female"} className="size-16 text-3xl" />
              <b className="text-3xl font-light">{card.firstName ?? "בלי שם"} {card.lastName}</b>
            </div>
            <dl className="mt-5">
              {filled.map(([label, value], i) => (
                <div key={label} className="pop flex gap-4 border-b py-1.5 text-[15px]" style={{ animationDelay: `${120 + i * 70}ms` }}>
                  <dt className="w-24 shrink-0 text-ink-muted">{label}</dt>
                  <dd className="min-w-0 break-words"><bdi>{value}</bdi></dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="flex min-h-76 items-center justify-center text-center text-ink-muted">כאן יופיע הכרטיס המסודר</p>
        )}
      </div>
    </div>
  );
};
