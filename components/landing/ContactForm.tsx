"use client";

import { useActionState } from "react";

import { Field } from "@/components/ui/Field";
import { contactAction } from "@/lib/actions/admin.actions";

export const ContactForm = () => {
  const [state, dispatch, isPending] = useActionState(contactAction, null);

  if (state?.success)
    return <p role="status" className="self-center font-display text-3xl font-bold">{state.message}</p>;

  return (
    <form action={dispatch} className="grid gap-4">
      <Field label="שם">{(c) => <input {...c} name="name" required maxLength={80} autoComplete="name" className="control" />}</Field>
      <Field label="טלפון או אימייל">{(c) => <input {...c} name="contact" required maxLength={120} className="control" />}</Field>
      <Field label="הודעה">{(c) => <textarea {...c} name="message" required rows={3} maxLength={2000} className="control" />}</Field>
      {state?.error && <p role="alert" className="text-danger">{state.error}</p>}
      <button className="btn-primary justify-self-start" disabled={isPending}>{isPending ? "שולחת…" : "שליחה"}</button>
    </form>
  );
};
