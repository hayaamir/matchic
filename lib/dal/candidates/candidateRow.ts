import type { CandidateProfile } from "@/lib/schema";
import { phoneKey } from "@/lib/phone";

// Missing optional answers become null, so clearing a field in the form really clears it.
export const candidateRow = ({ references: _references, ...profile }: CandidateProfile) => ({
  ...profile,
  fullName: `${profile.firstName} ${profile.lastName}`,
  phoneKey: phoneKey(profile.phone),
  email: profile.email ?? null,
  city: profile.city ?? null,
  region: profile.region ?? null,
  style: profile.style ?? null,
  shlichut: profile.shlichut ?? null,
  heightCm: profile.heightCm ?? null,
  maritalStatus: profile.maritalStatus ?? null,
  ethnicity: profile.ethnicity ?? null,
  languages: profile.languages ?? null,
  education: profile.education ?? null,
  occupation: profile.occupation ?? null,
  about: profile.about ?? null,
  fatherName: profile.fatherName ?? null,
  fatherOccupation: profile.fatherOccupation ?? null,
  motherName: profile.motherName ?? null,
  motherOccupation: profile.motherOccupation ?? null,
  siblings: profile.siblings ?? null,
  prefAgeMin: profile.prefAgeMin ?? null,
  prefAgeMax: profile.prefAgeMax ?? null,
  prefHeightMin: profile.prefHeightMin ?? null,
  prefHeightMax: profile.prefHeightMax ?? null,
  prefShlichut: profile.prefShlichut ?? null,
  lookingFor: profile.lookingFor ?? null,
});
