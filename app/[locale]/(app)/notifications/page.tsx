import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getNotifications } from "@/lib/dal/notifications/getNotifications.dal";
import { NotificationList } from "@/components/shell/NotificationList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "עדכונים" };

const NotificationsPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const items = await getNotifications(user.id);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="עדכונים" />
      <NotificationList items={items} />
    </div>
  );
};

export default NotificationsPage;
