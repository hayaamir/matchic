"use client";

import { useState } from "react";

import { createTaskAction } from "@/lib/actions/tasks.actions";
import { useAction } from "@/components/ui/useAction";

type TaskFormProps = { candidateId?: string; matchId?: string };

export const TaskForm = ({ candidateId, matchId }: TaskFormProps) => {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const { isPending, run } = useAction();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    run(() => createTaskAction({ title, due, candidateId, matchId }), () => {
      setTitle("");
      setDue("");
    });
  };

  return (
    <form onSubmit={submit} className="mb-4 flex flex-wrap gap-2">
      <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="משימה חדשה" placeholder="למשל: להתקשר לרב לבירורים" maxLength={200} required className="control min-w-48 flex-1" />
      <input value={due} onChange={(e) => setDue(e.target.value)} type="date" aria-label="תאריך" className="control w-auto" />
      <button className="btn-primary" disabled={isPending}>הוספה</button>
    </form>
  );
};
