"use client";

import {
  useEffect,
  useId,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;

export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled = false,
  autoFocus = true,
  length = OTP_LENGTH,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  length?: number;
  className?: string;
}) {
  const id = useId();
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const completedFor = useRef<string | null>(null);
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (!autoFocus || disabled) return;
    const firstEmpty = digits.findIndex((d) => !d);
    refs.current[firstEmpty === -1 ? 0 : firstEmpty]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount / re-enable
  }, [autoFocus, disabled]);

  useEffect(() => {
    if (value.length < length) completedFor.current = null;
  }, [value, length]);

  function emitComplete(code: string) {
    if (code.length !== length || !/^\d+$/.test(code)) return;
    if (completedFor.current === code) return;
    completedFor.current = code;
    onComplete?.(code);
  }

  function setDigit(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    const chars = cleaned.slice(0, length - index).split("");
    const nextDigits = [...digits];
    chars.forEach((char, offset) => {
      nextDigits[index + offset] = char;
    });
    const next = nextDigits.join("").slice(0, length);
    onChange(next);

    const focusAt = Math.min(index + chars.length, length - 1);
    refs.current[focusAt]?.focus();
    refs.current[focusAt]?.select();

    emitComplete(next);
  }

  function onKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      // Prevent form autofill from submitting multiple times.
      e.preventDefault();
      emitComplete(digits.join(""));
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        setDigit(index, "");
        return;
      }
      if (index > 0) {
        const next = digits.map((d, i) => (i === index - 1 ? "" : d)).join("");
        onChange(next);
        refs.current[index - 1]?.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      refs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      refs.current[index + 1]?.focus();
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusAt = Math.min(pasted.length, length) - 1;
    refs.current[Math.max(focusAt, 0)]?.focus();
    emitComplete(pasted);
  }

  return (
    <div
      className={cn("flex justify-center gap-2 sm:gap-2.5", className)}
      role="group"
      aria-label="One-time verification code"
    >
      {digits.map((digit, index) => (
        <input
          key={`${id}-${index}`}
          ref={(el) => {
            refs.current[index] = el;
          }}
          id={index === 0 ? id : undefined}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="\d*"
          maxLength={1}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          onChange={(e) => setDigit(index, e.target.value)}
          onKeyDown={(e) => onKeyDown(index, e)}
          onPaste={onPaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            "h-12 w-10 rounded-xl border border-line bg-white text-center font-display text-xl tracking-normal text-navy shadow-[0_1px_2px_rgba(12,20,34,0.04)] outline-none transition sm:h-14 sm:w-12 sm:text-2xl",
            "placeholder:text-muted/40 focus:border-navy/35 focus:ring-4 focus:ring-navy/8",
            "disabled:cursor-not-allowed disabled:bg-[#f7f8fa] disabled:opacity-70",
            digit && "border-navy/20 bg-[#fafbfc]",
          )}
        />
      ))}
    </div>
  );
}
