"use client";

import { CalendarPlus, Trash2 } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { dayKey, daysFromToday, relativeDay } from "@/lib/dates";
import { deleteTaskAction, toggleTaskAction } from "@/lib/actions/tasks.actions";
import { useAction } from "@/components/ui/useAction";

type Task = {
  id: string;
  title: string;
  dueAt: Date | null;
  doneAt: Date | null;
  candidate?: { id: string; firstName: string; lastName: string } | null;
  match?: { id: string; candidateA: { firstName: string }; candidateB: { firstName: string } } | null;
};
type TaskListProps = { tasks: Task[] };

const calendarUrl = (title: string, due: Date) => {
  const compact = (d: Date) => dayKey(d).replaceAll("-", "");
  const next = new Date(due.getTime() + 86_400_000);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compact(due)}/${compact(next)}`,
  })}`;
};

export const TaskList = ({ tasks }: TaskListProps) => {
  const { isPending, run } = useAction();

  if (tasks.length === 0) return <p className="text-ink-soft">אין משימות פתוחות.</p>;

  return (
    <ul className="divide-y overflow-hidden rounded-3xl border bg-white">
      {tasks.map((task) => {
        const late = task.dueAt && !task.doneAt && daysFromToday(task.dueAt) < 0;
        return (
          <li key={task.id} className="flex items-start gap-3 px-4 py-3">
            <input
              type="checkbox"
              checked={!!task.doneAt}
              disabled={isPending}
              onChange={(e) => run(() => toggleTaskAction(task.id, e.target.checked))}
              aria-label={`בוצע: ${task.title}`}
              className="mt-1 size-5 shrink-0 accent-accent-deep"
            />
            <div className="min-w-0 flex-1">
              <p className={cn("break-words", task.doneAt && "text-ink-muted line-through")}>{task.title}</p>
              <p className="flex flex-wrap gap-x-3 text-sm text-ink-muted">
                {task.dueAt && <span className={cn(late && "font-medium text-danger")}>{late && "באיחור: "}{relativeDay(task.dueAt)}</span>}
                {task.candidate && <Link href={`/candidates/${task.candidate.id}`} className="link">{task.candidate.firstName} {task.candidate.lastName}</Link>}
                {task.match && <Link href={`/matches/${task.match.id}`} className="link">{task.match.candidateA.firstName} ו{task.match.candidateB.firstName}</Link>}
              </p>
            </div>
            {task.dueAt && !task.doneAt && (
              <a href={calendarUrl(task.title, task.dueAt)} target="_blank" rel="noreferrer" aria-label="הוספה ליומן Google" title="הוספה ליומן Google" className="flex size-9 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-ink">
                <CalendarPlus size={18} aria-hidden="true" />
              </a>
            )}
            <button type="button" disabled={isPending} onClick={() => run(() => deleteTaskAction(task.id))} aria-label={`מחיקת המשימה ${task.title}`} className="flex size-9 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-danger">
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
};
