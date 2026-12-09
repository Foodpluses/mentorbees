"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function PasswordField({
  id,
  name = "password",
  label = "Password",
  placeholder = "Password",
  required = true,
  minLength = 8,
  autoComplete = "new-password",
  className,
  inputClassName,
  error,
  value,
  defaultValue,
  onChange,
}: {
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  className?: string;
  inputClassName?: string;
  error?: string | null;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}) {
  const [show, setShow] = useState(false);
  const inputId = id || name;

  return (
    <div className={className}>
      <label className="label-field" htmlFor={inputId}>
        {label}
        {required ? " *" : ""}
      </label>
      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={show ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={cn(
            "input-field pr-11",
            inputClassName,
            error && "border-danger/50 focus:border-danger",
          )}
          {...(onChange
            ? {
                value: value ?? "",
                onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                  onChange(e.target.value),
              }
            : { defaultValue })}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition hover:bg-[#eef1f5] hover:text-navy"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? <p className="mt-1.5 text-[12px] text-danger">{error}</p> : null}
    </div>
  );
}
