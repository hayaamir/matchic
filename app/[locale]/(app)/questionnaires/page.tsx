import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getQuestionnaireLinks } from "@/lib/dal/questionnaires/getQuestionnaireLinks.dal";
import { LinkList } from "@/components/questionnaires/LinkList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "שאלונים" };

const QuestionnairesPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const links = await getQuestionnaireLinks(user.id);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="שאלונים" text="קישור אישי לכל משודך. הוא ממלא מהטלפון, בלי להירשם, והכרטיס מופיע אצלך. כל קישור עובד פעם אחת, למשך 30 יום." />
      <LinkList links={links.map((l) => ({ ...l, expired: l.expiresAt < new Date() }))} />
    </div>
  );
};

export default QuestionnairesPage;
