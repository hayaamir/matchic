"use client";

import { useActionState } from "react";

import { Link } from "@/i18n/navigation";
import { resetPasswordAction } from "@/lib/actions/auth.actions";
import { Field } from "@/components/ui/Field";

type ResetFormProps = { token: string };

export const ResetForm = ({ token }: ResetFormProps) => {
  const [state, dispatch, isPending] = useActionState(resetPasswordAction, null);

  if (state?.success)
    return (
      <p role="status">
        הסיסמה הוחלפה. <Link href="/login" className="link">לכניסה</Link>
      </p>
    );

  return (
    <form action={dispatch} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      <Field label="סיסמה חדשה" hint="לפחות 10 תווים" error={state?.error}>
        {(c) => <input {...c} name="password" type="password" dir="ltr" autoComplete="new-password" className="control" />}
      </Field>
      <button className="btn-primary" disabled={isPending}>שמירה</button>
    </form>
  );
};
