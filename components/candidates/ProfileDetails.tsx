import { labelOf, labelsOf, maritalLabel, maritalOptions, regionOptions, sectorOptions, shlichutOptions, styleOptions } from "@/lib/labels";
import type { CandidateDetails } from "@/lib/dal/candidates/getCandidate.dal";

type ProfileDetailsProps = { candidate: CandidateDetails };

const range = (min: number | null, max: number | null, unit = "") => {
  if (min && max) return `${min} עד ${max}${unit}`;
  if (min) return `מ-${min}${unit}`;
  return max ? `עד ${max}${unit}` : "";
};

const Rows = ({ rows }: { rows: [string, string | number | null | undefined][] }) => {
  const filled = rows.filter(([, value]) => value);
  if (filled.length === 0) return <p className="text-ink-muted">עוד לא מולא.</p>;
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {filled.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-ink-muted">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export const ProfileDetails = ({ candidate: c }: ProfileDetailsProps) => {
  const sectionClass = "border-t pt-6 first:border-0 first:pt-0";
  return (
    <div className="grid gap-7">
      {c.about && (
        <section className={sectionClass}>
          <h2 className="mb-3 text-2xl">{c.gender === "male" ? "קצת עליו" : "קצת עליה"}</h2>
          <p className="max-w-prose break-words whitespace-pre-line">{c.about}</p>
        </section>
      )}
      <section className={sectionClass}>
        <h2 className="mb-3 text-2xl">רקע</h2>
        <Rows
          rows={[
            ["מגזר", labelOf(sectorOptions, c.sector)],
            ["סגנון", labelOf(styleOptions, c.style)],
            ["שליחות", labelOf(shlichutOptions, c.shlichut)],
            ["מצב משפחתי", maritalLabel(c.maritalStatus, c.gender)],
            ["ילדים", c.childrenCount],
            ["כהן", c.isCohen ? "כן" : null],
            ["גובה", c.heightCm ? `${c.heightCm} ס״מ` : null],
            ["אזור", labelOf(regionOptions, c.region)],
            ["לימודים", c.education],
            ["עיסוק", c.occupation],
            ["עדה", c.ethnicity],
            ["שפות", c.languages],
          ]}
        />
      </section>
      <section className={sectionClass}>
        <h2 className="mb-3 text-2xl">{c.gender === "male" ? "מה הוא מחפש" : "מה היא מחפשת"}</h2>
        {c.lookingFor && <p className="mb-4 max-w-prose break-words whitespace-pre-line">{c.lookingFor}</p>}
        <Rows
          rows={[
            ["גילאים", range(c.prefAgeMin, c.prefAgeMax)],
            ["גובה", range(c.prefHeightMin, c.prefHeightMax, " ס״מ")],
            ["סגנון", labelsOf(styleOptions, c.prefStyles)],
            ["שליחות", labelOf(shlichutOptions, c.prefShlichut)],
            ["מצב משפחתי", labelsOf(maritalOptions, c.prefMarital)],
            ["אזורים", labelsOf(regionOptions, c.prefRegions)],
            ["מגזרים", labelsOf(sectorOptions, c.prefSectors)],
          ]}
        />
      </section>
      <section className={sectionClass}>
        <h2 className="mb-3 text-2xl">משפחה</h2>
        <Rows
          rows={[
            ["האב", [c.fatherName, c.fatherOccupation].filter(Boolean).join(", ")],
            ["האם", [c.motherName, c.motherOccupation].filter(Boolean).join(", ")],
            ["אחים ואחיות", c.siblings],
          ]}
        />
      </section>
      {c.access !== "preview" && (
        <section className={sectionClass}>
          <h2 className="mb-3 text-2xl">בירורים</h2>
          {c.references.length === 0 && <p className="text-ink-muted">אין עדיין אנשי קשר לבירורים.</p>}
          <ul className="space-y-3">
            {c.references.map((r) => (
              <li key={r.id}>
                <b>{r.name}</b>{r.relation && `, ${r.relation}`}
                {r.phone && <> · <a href={`tel:${r.phone}`} dir="ltr" className="link">{r.phone}</a></>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
