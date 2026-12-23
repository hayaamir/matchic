"use client";

import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { relativeDay } from "@/lib/dates";
import { markAllReadAction } from "@/lib/actions/tasks.actions";

type NotificationListProps = { items: { id: string; title: string; href: string; createdAt: Date; readAt: Date | null }[] };

export const NotificationList = ({ items }: NotificationListProps) => {
  // Opening the page marks everything as read, but what was new stays bold until she leaves.
  const [fresh] = useState(() => items.filter((n) => !n.readAt).map((n) => n.id));

  useEffect(() => {
    if (fresh.length > 0) void markAllReadAction().catch(() => {});
  }, [fresh]);

  if (items.length === 0)
    return <p className="text-ink-soft">כשמשודך ימלא שאלון או ששדכנית תפנה אלייך, זה יופיע כאן.</p>;

  return (
    <ul className="divide-y">
      {items.map((n) => (
        <li key={n.id}>
          <Link href={n.href} className="flex justify-between gap-4 px-2 py-4 hover:bg-paper">
            <span className={cn(fresh.includes(n.id) && "font-bold")}>
              {n.title}
              {fresh.includes(n.id) && <span className="sr-only"> (חדש)</span>}
            </span>
            <span className="shrink-0 text-sm text-ink-muted">{relativeDay(n.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};
