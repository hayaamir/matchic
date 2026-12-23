import type { Metadata } from "next";

import { CandidateForm } from "@/components/CandidateForm/CandidateForm";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "משודך חדש" };

const NewCandidatePage = () => {
  return (
    <>
      <PageHeader title="משודך חדש" text="חובה רק מה שמסומן בכוכבית. ככל שיש יותר פרטים, ההתאמות מדויקות יותר." />
      <CandidateForm />
    </>
  );
};

export default NewCandidatePage;
