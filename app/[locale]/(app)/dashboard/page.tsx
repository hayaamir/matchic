import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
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
import { Lchaim } from "@/components/ui/Lchaim";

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

  const isStuck = (m: (typeof live)[number]) => daysFromToday(m.updatedAt) <= -14;
  const stuck = live.filter(isStuck);
  // Proposals nobody touched for two weeks come first, so none is forgotten.
  const shown = [...stuck, ...live.filter((m) => !isStuck(m))].slice(0, 6);

  const numbers = [
    { label: "ממתינים להצעה", value: stats.waiting, href: "/candidates?status=active", tone: "bg-accent-tint" },
    { label: "הצעות פתוחות", value: stats.openMatches, href: "/matches", tone: "bg-blush" },
    { label: "שאלונים לבדיקה", value: stats.needsReview, href: "/candidates?status=review", tone: "bg-accent-soft" },
    { label: "שידוכים שנסגרו השנה", value: stats.engagedThisYear, href: "/reports", tone: "bg-silver" },
  ];

  return (
    <>
      <section className="mb-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-wine px-6 py-9 text-cream sm:px-10 sm:py-12">
          <h1 className="display text-5xl sm:text-7xl">שלום, {user.firstName ?? user.name ?? ""}</h1>
          <p className="mt-3 text-xl">
            {dueTasks.length === 0 ? "אין משימות דחופות להיום." : dueTasks.length === 1 ? "משימה אחת מחכה לך היום." : `${dueTasks.length} משימות מחכות לך היום.`}
          </p>
          {stats.total > 0 && (
            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="/matches/round" className="btn-apricot">סבב התאמות</Link>
              <NewLinkButton />
            </div>
          )}
          <Lchaim className="absolute end-8 -bottom-6 hidden w-80 md:block lg:w-96" />
        </div>
        {stats.total > 0 && (
          <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {numbers.map((n) => (
              <Link key={n.label} href={n.href} className={cn("flex flex-col-reverse justify-end rounded-3xl px-5 py-5 transition-transform hover:-translate-y-1", n.tone)}>
                <dt className="mt-1 leading-tight">{n.label}</dt>
                <dd className="display text-6xl">{n.value}</dd>
              </Link>
            ))}
          </dl>
        )}
      </section>

      {stats.total === 0 ? (
        <EmptyState title="מתחילים מהמשודך הראשון" text="אפשר להזין פרטים לבד, להדביק כרטיס שקיבלת בוואטסאפ, או לשלוח שאלון שהמשודך ימלא בעצמו.">
          <Link href="/candidates/new" className="btn-primary">הוספת משודך</Link>
          <Link href="/questionnaires" className="btn-line">שליחת שאלון</Link>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
          <section>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-3xl">הצעות בתנועה</h2>
              <Link href="/matches" className="link inline-flex items-center gap-1">לכל ההצעות <ArrowLeft size={16} aria-hidden="true" /></Link>
            </div>
            {stuck.length > 0 && (
              <p className="mb-3 text-ink-soft">
                {stuck.length === 1 ? "הצעה אחת לא זזה כבר שבועיים." : `${stuck.length} הצעות לא זזו כבר שבועיים.`} כדאי להרים טלפון או להוריד מהפרק.
              </p>
            )}
            {live.length === 0 ? (
              <p className="rounded-2xl bg-paper p-5 text-ink-soft">
                עוד אין הצעות פתוחות. <Link href="/matches/round" className="link">סבב התאמות</Link> יציע זוגות מתוך המשודכים שלך.
              </p>
            ) : (
              <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
                {shown.map((m) => <li key={m.id}><MatchRow match={m} userId={user.id} /></li>)}
              </ul>
            )}
          </section>
          <div className="grid grid-cols-1 content-start gap-10">
            <section>
              <h2 className="mb-3 text-3xl">משימות קרובות</h2>
              <TaskList tasks={tasks.slice(0, 5)} />
            </section>
            <section>
              <h2 className="mb-3 text-3xl">מה חדש</h2>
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
      )}
    </>
  );
};

export default DashboardPage;
