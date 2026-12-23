import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidates } from "@/lib/dal/candidates/getCandidates.dal";
import { CandidateBrowser } from "@/components/candidates/CandidateBrowser";
import { NewLinkButton } from "@/components/questionnaires/NewLinkButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "משודכים" };

type Props = { searchParams: Promise<{ status?: string }> };

const CandidatesPage = async ({ searchParams }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const [candidates, { status }] = await Promise.all([getCandidates(user.id), searchParams]);

  return (
    <>
      <PageHeader title="משודכים">
        <NewLinkButton />
        {candidates.length > 0 && (
          <a href="/api/export" download className="btn-line"><Download size={17} aria-hidden="true" /> ייצוא לאקסל</a>
        )}
      </PageHeader>
      {candidates.length === 0 ? (
        <EmptyState title="המחברת עוד ריקה" text="הוסיפי משודך ראשון, או שלחי לו שאלון למילוי עצמי.">
          <Link href="/candidates/new" className="btn-primary">הוספת משודך</Link>
        </EmptyState>
      ) : (
        <CandidateBrowser
          initialStatus={status ?? ""}
          candidates={candidates.map((c) => ({
            id: c.id, firstName: c.firstName, lastName: c.lastName, gender: c.gender, dateOfBirth: c.dateOfBirth,
            city: c.city, region: c.region, style: c.style, sector: c.sector, maritalStatus: c.maritalStatus,
            shlichut: c.shlichut, status: c.status, tags: c.tags, phone: c.phone, needsReview: c.needsReview,
            occupation: c.occupation, education: c.education, about: c.about, photoId: c.candidateImages[0]?.id,
            matches: c._count.matchesAsA + c._count.matchesAsB, updatedAt: c.updatedAt,
          }))}
        />
      )}
    </>
  );
};

export default CandidatesPage;
