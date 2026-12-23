"use client";

import { toast } from "sonner";

import { createMatchAction } from "@/lib/actions/matches.actions";
import { useAction } from "@/components/ui/useAction";

type CreateMatchButtonProps = { firstId: string; secondId: string };

export const CreateMatchButton = ({ firstId, secondId }: CreateMatchButtonProps) => {
  const { isPending, run } = useAction();

  return (
    <button type="button" className="btn-primary" disabled={isPending} onClick={() => run(() => createMatchAction(firstId, secondId), () => toast.success("ההצעה נפתחה ומחכה בלוח ההצעות"))}>
      פתיחת הצעה
    </button>
  );
};
