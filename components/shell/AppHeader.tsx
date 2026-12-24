"use client";

import { signOut } from "next-auth/react";
import { Bell, CalendarCheck, HeartHandshake, House, LogOut, Menu, Plus, Settings, Users, Waypoints } from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";

type AppHeaderProps = { name: string; unread: number; isAdmin: boolean };

const mainNav = [
  { href: "/dashboard", label: "היום", icon: House },
  { href: "/candidates", label: "משודכים", icon: Users },
  { href: "/matches", label: "הצעות", icon: HeartHandshake },
  { href: "/network", label: "רשת", icon: Waypoints },
  { href: "/tasks", label: "משימות", icon: CalendarCheck },
];

export const AppHeader = ({ name, unread, isAdmin }: AppHeaderProps) => {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreNav = [
    { href: "/questionnaires", label: "שאלונים" },
    { href: "/reports", label: "דוחות" },
    { href: "/settings", label: "הגדרות" },
    ...(isAdmin ? [{ href: "/admin", label: "ניהול המערכת" }] : []),
  ];

  return (
    <>
      <header className="no-print sticky top-0 z-30 bg-wine text-cream">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-8">
          <Link href="/dashboard" className="shrink-0">
            <Logo className="h-9 w-auto" />
          </Link>
          <nav aria-label="ניווט ראשי" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center rounded-full px-4.5 font-semibold",
                  isActive(item.href) ? "bg-apricot text-ink" : "hover:bg-white/12"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1 lg:ms-0">
            <Link href="/candidates/new" className="btn-apricot px-3.5 sm:px-5">
              <Plus size={18} aria-hidden="true" />
              <span className="max-sm:sr-only">משודך חדש</span>
            </Link>
            <Link
              href="/notifications"
              aria-label={unread ? `עדכונים, ${unread} חדשים` : "עדכונים"}
              className="relative flex size-11 items-center justify-center rounded-full hover:bg-white/12"
            >
              <Bell size={20} aria-hidden="true" />
              {unread > 0 && (
                <span className="absolute end-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-cream px-1 text-[11px] font-bold text-ink">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
            {/* The key closes the menu after moving to another page. */}
            <details key={pathname} className="group relative">
              <summary aria-label="תפריט אישי" className="flex size-11 list-none items-center justify-center rounded-full hover:bg-white/12 [&::-webkit-details-marker]:hidden">
                <Menu size={20} aria-hidden="true" />
              </summary>
              <div className="absolute end-0 top-12 w-56 rounded-3xl border bg-white p-2 text-ink shadow-lg">
                <p className="flex items-center gap-2 truncate px-3 py-2 text-sm text-ink-muted">
                  <Settings size={14} aria-hidden="true" /> {name}
                </p>
                {moreNav.map((item) => (
                  <Link key={item.href} href={item.href} className="block rounded-xl px-3 py-2.5 hover:bg-paper">
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => signOut({ redirectTo: "/he/login" })}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start hover:bg-paper"
                >
                  <LogOut size={16} aria-hidden="true" /> יציאה
                </button>
              </div>
            </details>
          </div>
        </div>
      </header>

      <nav
        aria-label="ניווט תחתון"
        className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {mainNav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold",
              isActive(href) ? "text-accent-deep" : "text-ink-soft"
            )}
          >
            <Icon size={21} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
};
