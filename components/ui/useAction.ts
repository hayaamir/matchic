"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/actions/result";

type Success = Extract<ActionResult, { success: true }>;

// Runs a server action from a button, with one way of reporting trouble.
export const useAction = () => {
  const [isPending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, onSuccess?: (result: Success) => void) =>
    startTransition(async () => {
      try {
        const result = await action();
        if (result.success) onSuccess?.(result);
        else toast.error(result.error);
      } catch {
        toast.error("אין חיבור לשרת. בדקי את האינטרנט ונסי שוב");
      }
    });

  return { isPending, run };
};
