import { ageFrom } from "@/lib/schema";
import { toCsv } from "@/lib/csv";
import { labelOf, maritalLabel, regionOptions, sectorOptions, statusOptions, styleOptions } from "@/lib/labels";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidates } from "@/lib/dal/candidates/getCandidates.dal";
import { recordAudit } from "@/lib/dal/audit/recordAudit.dal";

export const GET = async () => {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });

  const candidates = await getCandidates(user.id);
  await recordAudit(user.id, "candidates_exported");
  const csv = toCsv([
    ["שם פרטי", "שם משפחה", "גיל", "מין", "סטטוס", "טלפון", "אימייל", "עיר", "אזור", "מגזר", "סגנון", "מצב משפחתי", "לימודים", "עיסוק", "על עצמו/ה", "מה מחפש/ת", "הערות פרטיות", "תגיות"],
    ...candidates.map((c) => [
      c.firstName, c.lastName, ageFrom(c.dateOfBirth), c.gender === "male" ? "גבר" : "אישה",
      labelOf(statusOptions, c.status), c.phone, c.email, c.city, labelOf(regionOptions, c.region),
      labelOf(sectorOptions, c.sector), labelOf(styleOptions, c.style),
      maritalLabel(c.maritalStatus, c.gender), c.education, c.occupation, c.about, c.lookingFor,
      c.privateNotes, c.tags.join(", "),
    ]),
  ]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="matchic-candidates.csv"',
      "Cache-Control": "no-store",
    },
  });
};
