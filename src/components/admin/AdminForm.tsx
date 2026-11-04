import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminSectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[1.5rem] leading-tight text-navy sm:text-[1.75rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[12px] text-ink-soft sm:text-[13px]">{description}</p>
        )}
      </div>
      {action ? <div className="w-full shrink-0 sm:w-auto">{action}</div> : null}
    </div>
  );
}

export function AdminCard({
  children,
  className,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <div className={cn("admin-panel overflow-hidden rounded-xl", className)}>
      {title && (
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-[13px] font-semibold text-navy">{title}</h2>
        </div>
      )}
      {children}
    </div>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label-field">{label}</label>
      {children}
    </div>
  );
}

export function AdminButton({
  href,
  children,
  icon: Icon,
  variant = "primary",
  type = "button",
  className,
}: {
  href?: string;
  children: React.ReactNode;
  icon?: LucideIcon;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  type?: "button" | "submit";
  className?: string;
}) {
  const styles = {
    primary:
      "border-[#162033] bg-[#162033] text-[#ffffff] hover:bg-[#0c1422] shadow-[0_6px_16px_rgba(12,20,34,0.12)] [&_svg]:text-[#ffffff]",
    secondary:
      "bg-white text-[#162033] border-line hover:border-navy/25 hover:bg-[#f4f6f8] [&_svg]:text-[#162033]",
    ghost:
      "bg-transparent text-ink-soft border-transparent hover:bg-[#f4f6f8] hover:text-navy [&_svg]:text-current",
    danger:
      "bg-white text-[#9b3b3b] border-danger/20 hover:bg-danger/5 [&_svg]:text-[#9b3b3b]",
  }[variant];

  const classes = cn(
    "inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-3 text-[13px] font-semibold transition sm:w-auto",
    styles,
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} style={variant === "primary" ? { color: "#ffffff" } : undefined}>
        {Icon && <Icon size={14} color={variant === "primary" ? "#ffffff" : undefined} />}
        <span style={variant === "primary" ? { color: "#ffffff" } : undefined}>{children}</span>
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      style={variant === "primary" ? { color: "#ffffff" } : undefined}
    >
      {Icon && <Icon size={14} color={variant === "primary" ? "#ffffff" : undefined} />}
      <span style={variant === "primary" ? { color: "#ffffff" } : undefined}>{children}</span>
    </button>
  );
}

export function AdminIconAction({
  href,
  label,
  icon: Icon,
  variant = "ghost",
  type = "button",
}: {
  href?: string;
  label: string;
  icon: LucideIcon;
  variant?: "ghost" | "danger";
  type?: "button" | "submit";
}) {
  const classes = cn(
    "inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[12px] font-medium transition",
    variant === "danger"
      ? "border-danger/15 text-danger hover:bg-danger/5"
      : "border-line text-ink-soft hover:border-navy/20 hover:bg-[#f4f6f8] hover:text-navy",
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        <Icon size={13} />
        {label}
      </Link>
    );
  }

  return (
    <button type={type} className={classes}>
      <Icon size={13} />
      {label}
    </button>
  );
}
