import { labelOf, maritalLabel, sectorOptions, shlichutOptions, styleOptions } from "@/lib/labels";
import { ageFrom } from "@/lib/schema";
import type { Gender } from "@/lib/schema";

type Shareable = {
  firstName: string; gender: Gender; dateOfBirth: string; city: string | null; heightCm: number | null;
  sector: string; style: string | null; shlichut: string | null; maritalStatus: string | null;
  education: string | null; occupation: string | null; about: string | null; lookingFor: string | null;
};

// A profile to pass on in WhatsApp. Never a surname, phone number or private note.
export const shareText = (c: Shareable) => {
  const rows: [string, string | null][] = [
    ["גובה", c.heightCm ? `${c.heightCm} ס״מ` : null],
    ["עיר", c.city],
    ["מצב משפחתי", maritalLabel(c.maritalStatus, c.gender)],
    ["רקע", [labelOf(sectorOptions, c.sector), labelOf(styleOptions, c.style)].filter(Boolean).join(", ")],
    ["שליחות", labelOf(shlichutOptions, c.shlichut)],
    ["לימודים", c.education],
    ["עיסוק", c.occupation],
    [c.gender === "male" ? "קצת עליו" : "קצת עליה", c.about],
    [c.gender === "male" ? "מה מחפש" : "מה מחפשת", c.lookingFor],
  ];
  return [
    `*${c.firstName}, ${c.gender === "male" ? "בן" : "בת"} ${ageFrom(c.dateOfBirth)}*`,
    ...rows.filter(([, value]) => value).map(([label, value]) => `*${label}:* ${value}`),
  ].join("\n");
};
