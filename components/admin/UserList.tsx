"use client";

import { useState } from "react";
import { toast } from "sonner";

import { relativeDay } from "@/lib/dates";
import { createResetLinkAction, setUserStateAction } from "@/lib/actions/admin.actions";
import type { getUsers } from "@/lib/dal/admin/getUsers.dal";
import { Badge } from "@/components/ui/Badge";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useAction } from "@/components/ui/useAction";

type UserListProps = { users: Awaited<ReturnType<typeof getUsers>>; currentUserId: string };

export const UserList = ({ users, currentUserId }: UserListProps) => {
  const { isPending, run } = useAction();
  const [reset, setReset] = useState<{ userId: string; url: string } | null>(null);
  const change = (userId: string, kind: "approve" | "block" | "unblock", done: string) =>
    run(() => setUserStateAction({ userId, change: kind }), () => toast.success(done));

  return (
    <ul className="divide-y border-y">
      {users.map((u) => (
        <li key={u.id} className="grid items-center gap-3 py-4 md:grid-cols-[1fr_auto_auto]">
          <div className="min-w-0">
            <p className="font-bold">{u.name ?? "ללא שם"} {u.id === currentUserId && <span className="font-normal text-ink-muted">(את)</span>}</p>
            <p className="text-[15px] break-words text-ink-soft"><bdi>{u.email}</bdi>{u.phone && <> · <bdi>{u.phone}</bdi></>}{u.city && ` · ${u.city}`}</p>
            <p className="text-sm text-ink-muted">{u._count.userCandidates} משודכים · הצטרפה: {relativeDay(u.createdAt)}</p>
          </div>
          {!u.isActive ? <Badge tone="gray">חסומה</Badge> : u.approvedAt ? <Badge tone="sage">מאושרת</Badge> : <Badge tone="amber">מחכה לאישור</Badge>}
          {u.id !== currentUserId && (
            <div className="flex flex-wrap gap-1">
              {!u.approvedAt && u.isActive && <button type="button" className="btn-primary" disabled={isPending} onClick={() => change(u.id, "approve", "החשבון אושר")}>אישור</button>}
              <button type="button" className="btn-line" disabled={isPending} onClick={() => run(() => createResetLinkAction(u.id), (r) => setReset({ userId: u.id, url: `${window.location.origin}/he/reset/${r.token}` }))}>קישור לסיסמה</button>
              {u.isActive ? (
                <ConfirmButton title={`לחסום את ${u.name}?`} text="היא תצא מיד מהמערכת, והמשודכים שלה לא יופיעו ברשת. אפשר לבטל בכל רגע." confirmLabel="חסימה" className="btn-quiet" onConfirm={() => change(u.id, "block", "החשבון נחסם")}>חסימה</ConfirmButton>
              ) : (
                <button type="button" className="btn-quiet" disabled={isPending} onClick={() => change(u.id, "unblock", "החסימה בוטלה")}>ביטול חסימה</button>
              )}
            </div>
          )}
          {reset?.userId === u.id && (
            <label className="text-sm text-ink-soft md:col-span-3">
              קישור חד-פעמי לבחירת סיסמה. לוודא טלפונית שזו באמת היא, ואז לשלוח:
              <input readOnly dir="ltr" value={reset.url} onFocus={(e) => e.target.select()} className="control mt-1" />
            </label>
          )}
        </li>
      ))}
    </ul>
  );
};
