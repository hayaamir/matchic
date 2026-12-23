import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { daysFromToday, relativeDay } from "@/lib/dates";
import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getDashboard } from "@/lib/dal/dashboard/getDashboard.dal";
import { getMatches } from "@/lib/dal/matches/getMatches.dal";
import { getNotifications } from "@/lib/dal/notifications/getNotifications.dal";
import { getTasks } from "@/lib/dal/tasks/getTasks.dal";
import { MatchRow } from "@/components/matches/MatchRow";
import { NewLinkButton } from "@/components/questionnaires/NewLinkButton";
import { TaskList } from "@/components/tasks/TaskList";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "היום" };

const DashboardPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");

  const [stats, tasks, matches, notifications] = await Promise.all([
    getDashboard(user.id),
    getTasks(user.id, { openOnly: true }),
    getMatches(user.id),
    getNotifications(user.id),
  ]);
  const dueTasks = tasks.filter((t) => t.dueAt && daysFromToday(t.dueAt) <= 0);
  const live = matches.filter((m) => m.stage !== "engaged" && m.stage !== "declined");

  const numbers = [
    { label: "ממתינים להצעה", value: stats.waiting, href: "/candidates?status=active" },
    { label: "הצעות פתוחות", value: stats.openMatches, href: "/matches" },
    { label: "שאלונים לבדיקה", value: stats.needsReview, href: "/candidates?status=review" },
    { label: "שידוכים שנסגרו השנה", value: stats.engagedThisYear, href: "/reports" },
  ];

  return (
    <>
      <PageHeader
        title={`שלום, ${user.firstName ?? user.name ?? ""}`}
        text={dueTasks.length === 0 ? "אין משימות דחופות להיום." : dueTasks.length === 1 ? "משימה אחת מחכה לך היום." : `${dueTasks.length} משימות מחכות לך היום.`}
      >
        {stats.total > 0 && (
          <>
            <NewLinkButton />
            <Link href="/matches/round" className="btn-line">סבב התאמות</Link>
          </>
        )}
      </PageHeader>

      {stats.total === 0 ? (
        <EmptyState title="מתחילים מהמשודך הראשון" text="אפשר להזין פרטים לבד, להדביק כרטיס שקיבלת בוואטסאפ, או לשלוח שאלון שהמשודך ימלא בעצמו.">
          <Link href="/candidates/new" className="btn-primary">הוספת משודך</Link>
          <Link href="/questionnaires" className="btn-line">שליחת שאלון</Link>
        </EmptyState>
      ) : (
        <>
          <dl className="grid grid-cols-2 overflow-hidden rounded-2xl bg-accent-soft lg:grid-cols-4">
            {numbers.map((n) => (
              <Link key={n.label} href={n.href} className="flex flex-col-reverse justify-end px-5 py-4 hover:bg-accent-tint/50">
                <dt className="text-[15px] text-ink-soft">{n.label}</dt>
                <dd className="font-display text-4xl font-bold">{n.value}</dd>
              </Link>
            ))}
          </dl>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <section>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-2xl">הצעות בתנועה</h2>
                <Link href="/matches" className="link inline-flex items-center gap-1">לכל ההצעות <ArrowLeft size={16} aria-hidden="true" /></Link>
              </div>
              {live.length === 0 ? (
                <p className="rounded-2xl bg-paper p-5 text-ink-soft">
                  עוד אין הצעות פתוחות. <Link href="/matches/round" className="link">סבב התאמות</Link> יציע זוגות מתוך המשודכים שלך.
                </p>
              ) : (
                <ul className="divide-y rounded-2xl border">
                  {live.slice(0, 6).map((m) => <li key={m.id}><MatchRow match={m} userId={user.id} /></li>)}
                </ul>
              )}
            </section>
            <div className="grid content-start gap-10">
              <section>
                <h2 className="mb-3 text-2xl">משימות קרובות</h2>
                <TaskList tasks={tasks.slice(0, 5)} />
              </section>
              <section>
                <h2 className="mb-3 text-2xl">מה חדש</h2>
                {notifications.length === 0 ? (
                  <p className="text-ink-soft">כשמשודך ימלא שאלון או ששדכנית תפנה אלייך, זה יופיע כאן.</p>
                ) : (
                  <ul className="space-y-3">
                    {notifications.slice(0, 5).map((n) => (
                      <li key={n.id} className="flex justify-between gap-3">
                        <Link href={n.href} className="hover:text-accent-deep">{n.title}</Link>
                        <span className="shrink-0 text-sm text-ink-muted">{relativeDay(n.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default DashboardPage;
