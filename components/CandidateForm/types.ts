import type { UseFormReturn } from "react-hook-form";

import type { CandidateDetails } from "@/lib/dal/candidates/getCandidate.dal";

// Everything the inputs hold. Text stays text here, the zod schemas turn it into real values.
export type CandidateFormValues = {
  firstName: string; lastName: string; gender: string; dateOfBirth: string; phone: string;
  email: string; city: string; region: string; sector: string; style: string; shlichut: string;
  heightCm: string; maritalStatus: string; childrenCount: string; isCohen: boolean;
  ethnicity: string; languages: string; education: string; occupation: string; about: string;
  fatherName: string; fatherOccupation: string; motherName: string; motherOccupation: string;
  siblings: string; prefAgeMin: string; prefAgeMax: string; prefHeightMin: string;
  prefHeightMax: string; prefRegions: string[]; prefMarital: string[]; prefStyles: string[];
  prefSectors: string[]; prefShlichut: string; lookingFor: string;
  references: { name: string; phone: string; relation: string }[];
  status: string; privateNotes: string; tags: string[]; networkVisible: boolean; consent: boolean;
};

export type SectionProps = { form: UseFormReturn<CandidateFormValues> };

export const toFormValues = (c?: CandidateDetails): CandidateFormValues => {
  const text = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(v));
  return {
    firstName: text(c?.firstName), lastName: text(c?.lastName), gender: text(c?.gender),
    dateOfBirth: text(c?.dateOfBirth), phone: text(c?.phone), email: text(c?.email),
    city: text(c?.city), region: text(c?.region), sector: c?.sector ?? "chabad",
    style: text(c?.style), shlichut: text(c?.shlichut), heightCm: text(c?.heightCm),
    maritalStatus: text(c?.maritalStatus), childrenCount: text(c?.childrenCount || ""),
    isCohen: c?.isCohen ?? false, ethnicity: text(c?.ethnicity), languages: text(c?.languages),
    education: text(c?.education), occupation: text(c?.occupation), about: text(c?.about),
    fatherName: text(c?.fatherName), fatherOccupation: text(c?.fatherOccupation),
    motherName: text(c?.motherName), motherOccupation: text(c?.motherOccupation),
    siblings: text(c?.siblings), prefAgeMin: text(c?.prefAgeMin), prefAgeMax: text(c?.prefAgeMax),
    prefHeightMin: text(c?.prefHeightMin), prefHeightMax: text(c?.prefHeightMax),
    prefRegions: c?.prefRegions ?? [], prefMarital: c?.prefMarital ?? [],
    prefStyles: c?.prefStyles ?? [], prefSectors: c?.prefSectors ?? [],
    prefShlichut: text(c?.prefShlichut), lookingFor: text(c?.lookingFor),
    references: c?.references.map((r) => ({ name: r.name, phone: text(r.phone), relation: text(r.relation) })) ?? [],
    status: c?.status ?? "active", privateNotes: text(c?.privateNotes), tags: c?.tags ?? [],
    networkVisible: c?.networkVisible ?? false, consent: false,
  };
};
