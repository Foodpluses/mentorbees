"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useTransition } from "react";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
} from "lucide-react";
import { PAGE_SIZES, buildQuery, pageCount } from "@/lib/admin-query";
import { cn } from "@/lib/utils";

type FilterOption = { value: string; label: string };

function CompactSelect({
  name,
  value,
  options,
  icon: Icon,
  onChange,
}: {
  name: string;
  value: string;
  options: FilterOption[];
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative inline-flex min-w-[calc(50%-0.25rem)] flex-1 items-center sm:min-w-[7.5rem] sm:flex-none">
      {Icon && (
        <Icon
          size={13}
          className="pointer-events-none absolute left-2.5 z-10 text-muted"
        />
      )}
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-10 w-full appearance-none rounded-lg border border-line bg-white text-[13px] font-medium text-navy outline-none transition hover:border-navy/25 focus:border-navy/40 sm:h-9",
          Icon ? "pr-7 pl-8" : "px-2.5",
        )}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function AdminFilters({
  action,
  q,
  filters = [],
  sort,
  sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
    { value: "name", label: "Name A–Z" },
  ],
  pageSize,
}: {
  action: string;
  q: string;
  filters?: {
    name: string;
    label: string;
    value: string;
    options: FilterOption[];
  }[];
  sort: string;
  sortOptions?: FilterOption[];
  pageSize: number;
  preserve?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function navigate(next: Record<string, string | number | undefined>) {
    const params: Record<string, string | undefined> = {
      q: q || undefined,
      sort: sort !== "newest" ? sort : undefined,
      pageSize: String(pageSize),
      page: "1",
    };
    for (const filter of filters) {
      if (filter.value && filter.value !== "all") {
        params[filter.name] = filter.value;
      }
    }
    const qs = buildQuery(params, next);
    startTransition(() => {
      router.push(`${action}${qs}`);
    });
  }

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    navigate({ q: String(form.get("q") || "").trim() || undefined });
  }

  const hasActive =
    Boolean(q) ||
    sort !== "newest" ||
    pageSize !== 10 ||
    filters.some((f) => f.value && f.value !== "all");

  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-b border-line bg-[#fafbfc] px-2.5 py-2.5 sm:px-4",
        pending && "opacity-70",
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <form onSubmit={onSearch} className="relative w-full min-w-0 sm:min-w-[180px] sm:flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted"
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search…"
            className="h-10 w-full rounded-lg border border-line bg-white pr-3 pl-8 text-[13px] text-navy outline-none transition placeholder:text-muted hover:border-navy/25 focus:border-navy/40 sm:h-9"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => (
            <CompactSelect
              key={filter.name}
              name={filter.name}
              value={filter.value}
              icon={Filter}
              options={filter.options}
              onChange={(value) =>
                navigate({ [filter.name]: value === "all" ? undefined : value })
              }
            />
          ))}

          <CompactSelect
            name="sort"
            value={sort}
            icon={ArrowDownUp}
            options={sortOptions}
            onChange={(value) =>
              navigate({ sort: value === "newest" ? undefined : value })
            }
          />

          {hasActive && (
            <Link
              href={action}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium text-ink-soft transition hover:border-navy/25 hover:text-navy"
            >
              <RotateCcw size={13} />
              Reset
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminPagination({
  basePath,
  total,
  page,
  pageSize,
  params,
}: {
  basePath: string;
  total: number;
  page: number;
  pageSize: number;
  params: Record<string, string | undefined>;
}) {
  const pages = pageCount(total, pageSize);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const hrefFor = (updates: Record<string, string | number | undefined>) =>
    `${basePath}${buildQuery(params, updates)}`;

  return (
    <div className="flex flex-col gap-3 border-t border-line px-2.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-2.5">
      <p className="text-[12px] text-ink-soft">
        <span className="font-semibold text-navy">{from}</span>–
        <span className="font-semibold text-navy">{to}</span>
        <span className="mx-1 text-muted">of</span>
        <span className="font-semibold text-navy">{total}</span>
      </p>

      <div className="flex flex-col gap-2.5 xs:flex-row sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        <div className="flex items-center gap-1">
          <span className="mr-1 text-[11px] font-medium tracking-wide text-muted uppercase">
            Rows
          </span>
          {PAGE_SIZES.map((size) => (
            <Link
              key={size}
              href={hrefFor({ page: 1, pageSize: size })}
              className={cn(
                "inline-flex h-7 min-w-7 items-center justify-center rounded-md border px-1.5 text-[12px] font-semibold transition",
                pageSize === size
                  ? "border-[#162033] bg-[#162033] text-[#ffffff]"
                  : "border-line bg-white text-ink-soft hover:border-navy/25 hover:text-navy",
              )}
              style={pageSize === size ? { color: "#ffffff" } : undefined}
            >
              {size}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Link
            href={hrefFor({ page: Math.max(1, page - 1), pageSize })}
            aria-disabled={page <= 1}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-navy transition",
              page <= 1
                ? "pointer-events-none opacity-40"
                : "hover:border-navy/25 hover:bg-[#f4f6f8]",
            )}
          >
            <ChevronLeft size={14} />
            Prev
          </Link>
          <span className="min-w-[4.5rem] text-center text-[12px] font-medium text-ink-soft">
            {page} / {pages}
          </span>
          <Link
            href={hrefFor({ page: Math.min(pages, page + 1), pageSize })}
            aria-disabled={page >= pages}
            className={cn(
              "inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[12px] font-medium text-navy transition",
              page >= pages
                ? "pointer-events-none opacity-40"
                : "hover:border-navy/25 hover:bg-[#f4f6f8]",
            )}
          >
            Next
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminEmpty({ label }: { label: string }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-[13px] text-ink-soft">{label}</p>
    </div>
  );
}
