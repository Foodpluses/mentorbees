"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "honey";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-navy text-white hover:bg-navy-deep shadow-[0_10px_28px_rgba(12,20,34,0.12)] disabled:hover:bg-navy",
  secondary:
    "border border-line bg-white text-navy hover:border-navy/25 hover:bg-[#f7f8fa]",
  ghost: "bg-transparent text-ink-soft hover:bg-[#f4f6f8] hover:text-navy",
  danger:
    "border border-danger/20 bg-white text-danger hover:bg-danger/5",
  honey: "bg-honey text-navy hover:bg-[#e8c35a]",
};

export function Button({
  children,
  className,
  variant = "primary",
  loading = false,
  disabled,
  type = "button",
  loadingText,
  fullWidth,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold transition duration-200",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
        fullWidth && "w-full",
        variants[variant],
        className,
      )}
      style={
        variant === "primary" || variant === "honey"
          ? { color: variant === "primary" ? "#ffffff" : undefined }
          : undefined
      }
      {...props}
    >
      {loading ? (
        <Loader2 size={15} className="shrink-0 animate-spin" aria-hidden />
      ) : null}
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        {loading ? loadingText || children : children}
      </span>
    </button>
  );
}
