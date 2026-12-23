import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/dal/session/getCurrentUser.dal";
import { getTasks } from "@/lib/dal/tasks/getTasks.dal";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskList } from "@/components/tasks/TaskList";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "משימות" };

const TasksPage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/he/login");
  const tasks = await getTasks(user.id);
  const done = tasks.filter((t) => t.doneAt);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="משימות" text="טלפונים, בירורים ותזכורות. אפשר להוסיף כל משימה גם ליומן Google." />
      <TaskForm />
      <TaskList tasks={tasks.filter((t) => !t.doneAt)} />
      {done.length > 0 && (
        <details className="mt-8">
          <summary className="mb-3 font-medium text-ink-soft">בוצעו ({done.length})</summary>
          <TaskList tasks={done} />
        </details>
      )}
    </div>
  );
};

export default TasksPage;
