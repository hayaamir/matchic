import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getCandidate } from "@/lib/dal/candidates/getCandidate.dal";
import { CandidateForm } from "@/components/CandidateForm/CandidateForm";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "עריכת כרטיס" };

type Props = { params: Promise<{ candidateId: string }> };

const EditCandidatePage = async ({ params }: Props) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const candidate = await getCandidate(user.id, (await params).candidateId);
  if (candidate?.access !== "owner") notFound();

  return (
    <>
      <PageHeader title={`עריכה: ${candidate.firstName} ${candidate.lastName}`} />
      <CandidateForm candidate={candidate} />
    </>
  );
};

export default EditCandidatePage;
