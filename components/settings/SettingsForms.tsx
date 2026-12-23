"use client";

import { useActionState, useEffect } from "react";
import { signOut } from "next-auth/react";

import { changePasswordAction, claimAdminAction, deleteAccountAction, updateProfileAction } from "@/lib/actions/auth.actions";
import type { ActionResult } from "@/lib/actions/result";
import { Field } from "@/components/ui/Field";

type ProfileFormProps = { firstName: string | null; lastName: string | null; phone: string | null; city: string | null };

const Status = ({ state }: { state: ActionResult | null }) => {
  if (!state) return null;
  return state.success ? (
    <p role="status" className="text-sage">{state.message ?? "נשמר"}</p>
  ) : (
    <p role="alert" className="text-danger">{state.error}</p>
  );
};

// The old session is no longer valid after these changes, so leave right away.
const useSignOutOn = (state: ActionResult | null, to: string) => {
  useEffect(() => {
    if (state?.success) void signOut({ redirectTo: to });
  }, [state, to]);
};

export const ProfileForm = ({ firstName, lastName, phone, city }: ProfileFormProps) => {
  const [state, dispatch, isPending] = useActionState(updateProfileAction, null);

  return (
    <form action={dispatch} className="grid gap-4 sm:grid-cols-2">
      <Field label="שם פרטי">{(c) => <input {...c} key={firstName} name="firstName" defaultValue={firstName ?? ""} required className="control" />}</Field>
      <Field label="שם משפחה">{(c) => <input {...c} key={lastName} name="lastName" defaultValue={lastName ?? ""} required className="control" />}</Field>
      <Field label="טלפון">{(c) => <input {...c} key={phone} name="phone" type="tel" dir="ltr" defaultValue={phone ?? ""} required className="control text-end" />}</Field>
      <Field label="עיר">{(c) => <input {...c} key={city} name="city" defaultValue={city ?? ""} className="control" />}</Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn-primary" disabled={isPending}>שמירה</button>
        <Status state={state} />
      </div>
    </form>
  );
};

export const PasswordForm = () => {
  const [state, dispatch, isPending] = useActionState(changePasswordAction, null);
  useSignOutOn(state, "/he/login");

  return (
    <form action={dispatch} className="grid gap-4 sm:grid-cols-2">
      <Field label="סיסמה נוכחית">{(c) => <input {...c} name="current" type="password" dir="ltr" autoComplete="current-password" required className="control" />}</Field>
      <Field label="סיסמה חדשה" hint="לפחות 10 תווים">{(c) => <input {...c} name="next" type="password" dir="ltr" autoComplete="new-password" required className="control" />}</Field>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn-primary" disabled={isPending}>החלפת סיסמה</button>
        <Status state={state} />
      </div>
    </form>
  );
};

export const AdminCodeForm = () => {
  const [state, dispatch, isPending] = useActionState(claimAdminAction, null);

  return (
    <form action={dispatch} className="flex flex-wrap items-center gap-3">
      <input name="code" type="password" dir="ltr" autoComplete="off" required aria-label="קוד מנהלת" className="control max-w-xs" />
      <button className="btn-line" disabled={isPending}>אישור</button>
      <Status state={state} />
    </form>
  );
};

export const DeleteAccountForm = () => {
  const [state, dispatch, isPending] = useActionState(deleteAccountAction, null);
  useSignOutOn(state, "/he");

  return (
    <details>
      <summary className="font-medium text-danger">אני רוצה למחוק את החשבון</summary>
      <form action={dispatch} className="mt-4 grid max-w-xs gap-3">
        <Field label="לאישור, הסיסמה שלך">{(c) => <input {...c} name="password" type="password" dir="ltr" autoComplete="current-password" required className="control" />}</Field>
        <button className="btn-danger" disabled={isPending}>מחיקה לצמיתות</button>
        <Status state={state} />
      </form>
    </details>
  );
};
