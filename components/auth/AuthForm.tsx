"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { registerAction } from "@/lib/actions/auth.actions";
import { Field } from "@/components/ui/Field";

type Mode = "login" | "register";
type AuthFormProps = { initialMode: Mode };

export const AuthForm = ({ initialMode }: AuthFormProps) => {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [forgot, setForgot] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isRegister = mode === "register";

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(null);
    setFields({});
    startTransition(async () => {
      try {
        if (isRegister) {
          const result = await registerAction(null, formData);
          if (!result.success) {
            setFields(result.fields ?? {});
            setError(result.fields ? null : result.error);
            return;
          }
        }
        const signedIn = await signIn("credentials", {
          email: formData.get("email"),
          password: formData.get("password"),
          redirect: false,
        });
        if (signedIn?.error) setError("האימייל או הסיסמה לא נכונים. אחרי כמה ניסיונות הכניסה ננעלת לרבע שעה");
        else window.location.assign("/he/dashboard");
      } catch {
        setError("אין חיבור לשרת. בדקי את האינטרנט ונסי שוב");
      }
    });
  };

  return (
    <>
      <div className="mb-8 inline-flex rounded-full bg-paper p-1" role="group" aria-label="כניסה או הרשמה">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
              setFields({});
            }}
            className={cn("min-h-10 rounded-full px-5 text-[15px] font-medium", mode === m ? "bg-white shadow-sm" : "text-ink-soft")}
          >
            {m === "login" ? "כניסה" : "פתיחת חשבון"}
          </button>
        ))}
      </div>
      <h1 className="display text-5xl">{isRegister ? "נעים להכיר" : "ברוכה השבה"}</h1>

      {/* method="post": a click before the page finished loading must not put the password in the address bar. */}
      <form method="post" onSubmit={submit} noValidate className="mt-7 grid gap-4">
        {isRegister && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="שם פרטי" error={fields.firstName?.[0]}>
                {(c) => <input {...c} name="firstName" autoComplete="given-name" className="control" />}
              </Field>
              <Field label="שם משפחה" error={fields.lastName?.[0]}>
                {(c) => <input {...c} name="lastName" autoComplete="family-name" className="control" />}
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="טלפון" error={fields.phone?.[0]}>
                {(c) => <input {...c} name="phone" type="tel" dir="ltr" autoComplete="tel" className="control text-end" />}
              </Field>
              <Field label="עיר" error={fields.city?.[0]}>
                {(c) => <input {...c} name="city" autoComplete="address-level2" className="control" />}
              </Field>
            </div>
          </>
        )}
        <Field label="אימייל" error={fields.email?.[0]}>
          {(c) => <input {...c} name="email" type="email" dir="ltr" autoComplete="email" className="control text-end" />}
        </Field>
        <Field label="סיסמה" error={fields.password?.[0]} hint={isRegister ? "לפחות 10 תווים" : undefined}>
          {(c) => (
            <div className="relative">
              <input
                {...c}
                name="password"
                type={showPassword ? "text" : "password"}
                dir="ltr"
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="control ps-20 text-end"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute inset-y-0 end-0 px-4 text-sm font-medium text-accent-deep"
              >
                {showPassword ? "הסתרה" : "הצגה"}
              </button>
            </div>
          )}
        </Field>
        {isRegister && (
          <div>
            <label className="flex items-start gap-2.5 text-[15px]">
              <input type="checkbox" name="terms" className="mt-1.5 size-4 accent-accent-deep" />
              <span>
                קראתי את <Link href="/privacy" target="_blank" className="link">מדיניות הפרטיות</Link>, ואכניס פרטים של
                משודכים רק בהסכמתם
              </span>
            </label>
            {fields.terms && <p className="mt-1 text-[13px] text-danger">{fields.terms[0]}</p>}
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[15px] text-danger">{error}</p>}
        <button className="btn-primary mt-1 w-full text-base" disabled={isPending}>
          {isPending ? "רגע…" : isRegister ? "פתיחת חשבון" : "כניסה"}
        </button>
      </form>

      {!isRegister && (
        <div className="mt-5 text-[15px]">
          <button type="button" className="link" aria-expanded={forgot} onClick={() => setForgot((f) => !f)}>
            שכחתי סיסמה
          </button>
          {forgot && (
            <p className="mt-2 text-ink-soft">
              מנהלת המערכת תשלח לך קישור אישי לבחירת סיסמה חדשה.{" "}
              <Link href="/#contact" className="link">לכתוב למנהלת</Link>
            </p>
          )}
        </div>
      )}
    </>
  );
};
