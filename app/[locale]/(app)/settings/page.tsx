import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { AdminCodeForm, DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/settings/SettingsForms";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "הגדרות" };

const SettingsPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");

  const sections = [
    { title: "הפרטים שלי", text: "שדכנית שביקשה ממך היכרות רואה את השם, ואחרי אישור גם את הטלפון.", body: <ProfileForm firstName={user.firstName} lastName={user.lastName} phone={user.phone} city={user.city} /> },
    { title: "סיסמה", text: "החלפת סיסמה מוציאה אותך מכל המכשירים.", body: <PasswordForm /> },
    { title: "גיבוי", text: "קובץ עם כל המשודכים, שנפתח באקסל. הוא מכיל פרטים אישיים, אז כדאי לשמור אותו במקום בטוח.", body: <a href="/api/export" download className="btn-line">הורדת הקובץ</a> },
    ...(user.role === "admin" ? [] : [{ title: "ניהול המערכת", text: "אם קיבלת קוד מנהלת, מזינים אותו כאן פעם אחת.", body: <AdminCodeForm /> }]),
    { title: "מחיקת החשבון", text: "מוחק את החשבון, המשודכים, התמונות וההצעות. אי אפשר לשחזר.", body: <DeleteAccountForm /> },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="הגדרות" text={user.email} />
      {sections.map((s) => (
        <section key={s.title} className="grid gap-5 border-t py-8 md:grid-cols-[16rem_1fr] md:gap-10">
          <div>
            <h2 className="text-2xl">{s.title}</h2>
            <p className="mt-1 text-[15px] text-ink-soft">{s.text}</p>
          </div>
          <div>{s.body}</div>
        </section>
      ))}
    </div>
  );
};

export default SettingsPage;
