import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getUsers } from "@/lib/dal/admin/getUsers.dal";
import { getContactMessages } from "@/lib/dal/contact/getContactMessages.dal";
import { ContactList } from "@/components/admin/ContactList";
import { UserList } from "@/components/admin/UserList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "ניהול המערכת" };

const AdminPage = async () => {
  const user = await getCurrentUser();
  if (user?.role !== "admin") notFound();
  const [users, messages] = await Promise.all([getUsers(), getContactMessages()]);

  return (
    <>
      <PageHeader title="ניהול המערכת" text="אישור פותח לשדכנית את הרשת. חסימה מוציאה אותה מיד ומסתירה את המשודכים שלה מהרשת." />
      <UserList users={users} currentUserId={user.id} />
      <h2 className="mt-12 mb-3 text-2xl">פניות מהאתר</h2>
      <ContactList messages={messages} />
    </>
  );
};

export default AdminPage;
