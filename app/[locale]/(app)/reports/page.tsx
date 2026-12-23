import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";

import { labelOf, stageOptions, statusOptions } from "@/lib/labels";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getDashboard } from "@/lib/dal/dashboard/getDashboard.dal";
import { PrintButton } from "@/components/candidates/CardActions";
import { BarList } from "@/components/reports/BarList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "דוחות" };

const ReportsPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const data = await getDashboard(user.id);

  return (
    <>
      <PageHeader title="דוחות" text={`${data.total} משודכים: ${data.women} נשים ו-${data.men} גברים. ${data.engagedThisYear} שידוכים נסגרו השנה.`}>
        <PrintButton />
        <a href="/api/export" download className="btn-line"><Download size={17} aria-hidden="true" /> ייצוא לאקסל</a>
      </PageHeader>
      <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
        <BarList title="עד לאן ההצעות הגיעו" note="כל הצעה נספרת בכל שלב שעברה" items={data.funnel.map((f) => ({ label: labelOf(stageOptions, f.stage), count: f.count }))} />
        <BarList title="משודכים לפי סטטוס" items={data.statuses.map((s) => ({ label: labelOf(statusOptions, s.status), count: s.count }))} />
        <BarList title="משודכים לפי גיל" items={data.ages} />
        <BarList title="למה הצעות יורדות" items={data.declineReasons.map((r) => ({ label: r.reason, count: r.count }))} />
        <BarList title="משודכים חדשים לפי חודש" items={data.months.map((m) => ({ label: m.label, count: m.candidates }))} />
        <BarList title="הצעות חדשות לפי חודש" items={data.months.map((m) => ({ label: m.label, count: m.matches }))} />
      </div>
    </>
  );
};

export default ReportsPage;
