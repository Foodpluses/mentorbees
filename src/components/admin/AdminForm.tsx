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
    <div className="mb-in flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[1.7rem] leading-[1.08] tracking-[-0.03em] text-navy sm:text-[1.95rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-[13px] text-ink-soft">{description}</p>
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
    <div className={cn("mb-tray", className)}>
      {title && (
        <div className="px-3.5 pt-2 pb-2">
          <h2 className="text-[12.5px] font-semibold tracking-[-0.01em] text-navy">
            {title}
          </h2>
        </div>
      )}
      <div className="mb-card overflow-hidden">{children}</div>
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
      "border-[#141c2c] bg-[#141c2c] text-[#ffffff] hover:bg-[#0b111d] shadow-[0_1px_2px_rgba(12,18,30,0.18),0_6px_14px_-8px_rgba(12,18,30,0.35)] [&_svg]:text-[#ffffff]",
    secondary:
      "bg-white text-[#141c2c] border-[#dedad2] hover:border-navy/25 hover:bg-[#f6f4f0] [&_svg]:text-[#141c2c]",
    ghost:
      "bg-transparent text-ink-soft border-transparent hover:bg-[#f2f0ec] hover:text-navy [&_svg]:text-current",
    danger:
      "bg-white text-[#a63434] border-danger/20 hover:bg-danger/5 [&_svg]:text-[#a63434]",
  }[variant];

  const classes = cn(
    "inline-flex h-8.5 w-full items-center justify-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition active:scale-[0.985] sm:w-auto",
    styles,
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        style={variant === "primary" ? { color: "#ffffff" } : undefined}
      >
        {Icon && <Icon size={13.5} color={variant === "primary" ? "#ffffff" : undefined} />}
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
      {Icon && <Icon size={13.5} color={variant === "primary" ? "#ffffff" : undefined} />}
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
    "inline-flex h-7.5 items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-semibold transition",
    variant === "danger"
      ? "border-danger/15 bg-white text-danger hover:bg-danger/5"
      : "border-[#e4e1db] bg-white text-ink-soft hover:border-navy/25 hover:bg-[#f6f4f0] hover:text-navy",
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        <Icon size={12.5} />
        {label}
      </Link>
    );
  }

  return (
    <button type={type} className={classes}>
      <Icon size={12.5} />
      {label}
    </button>
  );
}
