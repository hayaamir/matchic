"use client";

import { relativeDay } from "@/lib/dates";
import { closeContactAction } from "@/lib/actions/admin.actions";
import { useAction } from "@/components/ui/useAction";

type ContactListProps = { messages: { id: string; name: string; contact: string; message: string; createdAt: Date }[] };

export const ContactList = ({ messages }: ContactListProps) => {
  const { isPending, run } = useAction();

  if (messages.length === 0) return <p className="text-ink-soft">אין פניות פתוחות.</p>;

  return (
    <ul className="divide-y">
      {messages.map((m) => (
        <li key={m.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
          <div className="min-w-0">
            <p><b>{m.name}</b> · <span dir="ltr">{m.contact}</span> · <span className="text-ink-muted">{relativeDay(m.createdAt)}</span></p>
            <p className="break-words whitespace-pre-line">{m.message}</p>
          </div>
          <button type="button" className="btn-line" disabled={isPending} onClick={() => run(() => closeContactAction(m.id))}>טופל</button>
        </li>
      ))}
    </ul>
  );
};
