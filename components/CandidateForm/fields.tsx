"use client";

import type { FieldPath, UseFormReturn } from "react-hook-form";

import type { Option } from "@/lib/labels";
import { Choices } from "@/components/ui/Choices";
import { Field } from "@/components/ui/Field";
import type { CandidateFormValues } from "./types";

type Name = FieldPath<CandidateFormValues>;
type BaseProps = {
  form: UseFormReturn<CandidateFormValues>;
  name: Name;
  label: string;
  hint?: string;
  required?: boolean;
  className?: string;
};

const errorOf = (form: UseFormReturn<CandidateFormValues>, name: Name) =>
  form.getFieldState(name, form.formState).error?.message;

type TextFieldProps = BaseProps & Pick<React.ComponentProps<"input">, "type" | "inputMode" | "placeholder" | "autoComplete">;

export const TextField = ({ form, name, label, hint, required, className, type = "text", ...rest }: TextFieldProps) => {
  const ltr = type === "tel" || type === "email";
  return (
    <Field label={label} hint={hint} required={required} error={errorOf(form, name)} className={className}>
      {(c) => (
        <input {...c} {...rest} type={type} dir={ltr ? "ltr" : undefined} className={`control ${ltr ? "text-end" : ""}`} {...form.register(name)} />
      )}
    </Field>
  );
};

export const LongField = ({ form, name, label, hint, required, className, placeholder }: BaseProps & { placeholder?: string }) => {
  return (
    <Field label={label} hint={hint} required={required} error={errorOf(form, name)} className={className}>
      {(c) => <textarea {...c} rows={4} placeholder={placeholder} className="control" {...form.register(name)} />}
    </Field>
  );
};

export const ChoiceField = ({ form, name, label, hint, required, className, options }: BaseProps & { options: Option[] }) => {
  return (
    <Choices
      legend={label}
      name={name}
      options={options}
      value={form.watch(name) as string | string[]}
      onChange={(value) => form.setValue(name, value, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
      hint={hint}
      error={errorOf(form, name)}
      required={required}
      className={className}
    />
  );
};

export const CheckField = ({ form, name, label, hint, className }: BaseProps) => {
  const error = errorOf(form, name);
  return (
    <div className={className}>
      <label className="flex items-start gap-2.5">
        <input type="checkbox" className="mt-1 size-5 shrink-0 accent-accent-deep" {...form.register(name)} />
        <span>
          {label}
          {hint && <span className="block text-[13px] text-ink-muted">{hint}</span>}
        </span>
      </label>
      {error && <p className="mt-1 text-[13px] text-danger">{error}</p>}
    </div>
  );
};
