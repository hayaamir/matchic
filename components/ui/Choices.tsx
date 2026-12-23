"use client";

import { cn } from "@/lib/utils";
import type { Option } from "@/lib/labels";

type ChoicesProps = {
  legend: string;
  name: string;
  options: Option[];
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
};

// Pills for a short list. An array value makes it a multiple choice.
export const Choices = ({ legend, name, options, value, onChange, error, hint, required, className }: ChoicesProps) => {
  const multiple = Array.isArray(value);
  const isOn = (option: string) => (multiple ? value.includes(option) : value === option);

  const toggle = (option: string) => {
    if (!multiple) return onChange(value === option && !required ? "" : option);
    onChange(isOn(option) ? value.filter((v) => v !== option) : [...value, option]);
  };

  return (
    <fieldset className={className}>
      <legend className="mb-1.5 text-[15px] font-medium">
        {legend}
        {required && <span className="text-accent-deep" aria-hidden="true"> *</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-deep",
              isOn(option.value)
                ? "border-accent-deep bg-accent-soft font-medium text-accent-deep"
                : "bg-white text-ink-soft hover:border-accent"
            )}
          >
            <input
              type="checkbox"
              name={`${name}-${option.value}`}
              checked={isOn(option.value)}
              onChange={() => toggle(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {(error || hint) && (
        <p className={`mt-1 text-[13px] ${error ? "text-danger" : "text-ink-muted"}`}>{error ?? hint}</p>
      )}
    </fieldset>
  );
};
