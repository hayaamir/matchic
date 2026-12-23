import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { countUnread } from "@/lib/dal/notifications/countUnread.dal";
import { AppHeader } from "@/components/shell/AppHeader";

export const metadata: Metadata = { robots: { index: false } };

const AppLayout = async ({ children }: { children: React.ReactNode }) => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");

  return (
    <>
      <a href="#main" className="btn-primary fixed start-4 top-2 z-50 -translate-y-20 focus:translate-y-0">
        דילוג לתוכן
      </a>
      <AppHeader
        name={user.firstName ?? user.name ?? user.email}
        unread={await countUnread(user.id)}
        isAdmin={user.role === "admin"}
      />
      <main id="main" className="page">{children}</main>
    </>
  );
};

export default AppLayout;
