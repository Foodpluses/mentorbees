import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Compact, high-craft page header inspired by precision desk interfaces:
 * optional breadcrumb/eyebrow, tight display title, concise subline, right actions.
 */
export function PageHeader({
  eyebrow,
  title,
  subline,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  subline?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-in flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
      style={{ ["--mb-delay" as string]: "0ms" }}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-0.5 font-display text-[1.9rem] leading-[1.08] tracking-[-0.03em] text-navy sm:text-[2.2rem]">
          {title}
        </h1>
        {subline ? (
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-ink-soft">
            {subline}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Outer warm recessed tray that nests crisp white inner cards + optional hairline footer strip.
 */
export function Tray({
  children,
  footer,
  className,
  delay,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <section
      className={cn("mb-tray", delay !== undefined && "mb-in", className)}
      style={
        delay !== undefined
          ? { ["--mb-delay" as string]: `${delay}ms` }
          : undefined
      }
    >
      {children}
      {footer ? (
        <div className="px-3.5 py-2.5 text-[12px] text-ink-soft">{footer}</div>
      ) : null}
    </section>
  );
}

/**
 * Structured panel inside a warm tray: header + crisp white body + optional footer link.
 */
export function Panel({
  title,
  caption,
  badge,
  action,
  footerLabel,
  footerHref,
  children,
  className,
  bodyClassName,
  delay,
}: {
  title: string;
  caption?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  footerLabel?: string;
  footerHref?: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  delay?: number;
}) {
  return (
    <section
      className={cn(
        "mb-tray flex flex-col",
        delay !== undefined && "mb-in",
        className,
      )}
      style={
        delay !== undefined
          ? { ["--mb-delay" as string]: `${delay}ms` }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3 px-3.5 pt-2.5 pb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-navy">
              {title}
            </h2>
            {badge}
          </div>
          {caption ? (
            <p className="mt-0.5 text-[12px] text-muted">{caption}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div className={cn("mb-card flex-1 overflow-hidden", bodyClassName)}>
        {children}
      </div>

      {footerLabel && footerHref ? (
        <Link
          href={footerHref}
          className="group flex items-center justify-between px-3.5 py-2 text-[12px] font-semibold text-ink-soft transition hover:text-navy"
        >
          <span>{footerLabel}</span>
          <ArrowUpRight
            size={13}
            className="text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
          />
        </Link>
      ) : null}
    </section>
  );
}

/**
 * Compact KPI tile with tabular numbers, subtle icon badge, and optional link behavior.
 */
export function MetricTile({
  label,
  value,
  hint,
  icon: Icon,
  href,
  accent = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  accent?: "default" | "honey" | "success";
}) {
  const iconTone = {
    default: "bg-[#f2f0ec] text-navy",
    honey: "bg-[#fbf5e4] text-honey-deep",
    success: "bg-[#e6f4ed] text-success",
  }[accent];

  const inner = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.11em] text-muted">
          {label}
        </span>
        <span
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-lg transition",
            iconTone,
            href && "group-hover:bg-navy group-hover:text-white",
          )}
        >
          <Icon size={14} strokeWidth={2} />
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="font-display text-[2rem] leading-none tracking-[-0.03em] text-navy tabular-nums">
          {value}
        </p>
        {hint ? (
          <span className="truncate text-[11.5px] text-muted">{hint}</span>
        ) : href ? (
          <ArrowUpRight
            size={14}
            className="text-muted/60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
          />
        ) : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="mb-card-interactive group block">
        {inner}
      </Link>
    );
  }
  return <div className="mb-card">{inner}</div>;
}

/**
 * Crisp semantic pill with a 6px colored dot.
 */
export function StatusPill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warn" | "navy" | "danger";
  className?: string;
}) {
  const styles = {
    neutral: "bg-[#f2f0ec] text-ink-soft [&>span]:bg-muted",
    success: "bg-[#e6f4ed] text-[#17593c] [&>span]:bg-[#1f8a5b]",
    warn: "bg-[#fbf5e4] text-[#8d6506] [&>span]:bg-[#d4a017]",
    navy: "bg-[#141c2c]/9 text-navy [&>span]:bg-navy",
    danger: "bg-[#fbeaea] text-[#8e2929] [&>span]:bg-[#c83c3c]",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.02em]",
        styles,
        className,
      )}
    >
      <span className="size-1.5 rounded-full" aria-hidden />
      {children}
    </span>
  );
}

/**
 * Polished empty state panel.
 */
export function EmptyPanel({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon ? (
        <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2f0ec] text-navy">
          <Icon size={18} strokeWidth={1.75} />
        </span>
      ) : null}
      <p className="text-[14px] font-semibold text-navy">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-[13px] text-ink-soft">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
