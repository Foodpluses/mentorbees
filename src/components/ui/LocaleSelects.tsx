"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { COUNTRIES, CURRENCIES, findCountry, findCurrency } from "@/lib/locales";
import { cn } from "@/lib/utils";

export function CountrySelect({
  name = "country",
  defaultValue = "United Kingdom",
  required = false,
}: {
  name?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const initial = findCountry(defaultValue) || COUNTRIES[0];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(initial);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dial.includes(q),
    );
  }, [query]);

  return (
    <div className="relative">
      <label className="label-field">Country</label>
      <input type="hidden" name={name} value={selected.name} required={required} />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field flex items-center justify-between gap-2 text-left"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="text-base leading-none">{selected.flag}</span>
          <span className="truncate">{selected.name}</span>
          <span className="rounded-md bg-[#f4f6f8] px-1.5 py-0.5 text-[11px] font-semibold text-ink-soft">
            {selected.code}
          </span>
          <span className="text-[12px] text-muted">{selected.dial}</span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-muted" />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close country list"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow)]">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2">
              <Search size={14} className="text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or code…"
                className="w-full bg-transparent text-[0.875rem] outline-none placeholder:text-muted"
              />
            </div>
            <div className="max-h-56 overflow-y-auto p-1.5">
              {filtered.map((country) => {
                const active = country.code === selected.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      setSelected(country);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[0.875rem] transition",
                      active
                        ? "bg-navy text-white"
                        : "text-ink hover:bg-[#f4f6f8]",
                    )}
                  >
                    <span className="text-base leading-none">{country.flag}</span>
                    <span className="min-w-0 flex-1 truncate">{country.name}</span>
                    <span
                      className={cn(
                        "text-[11px] font-semibold",
                        active ? "text-white/80" : "text-muted",
                      )}
                    >
                      {country.code}
                    </span>
                    <span
                      className={cn(
                        "text-[12px]",
                        active ? "text-white/70" : "text-muted",
                      )}
                    >
                      {country.dial}
                    </span>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="px-3 py-4 text-center text-sm text-muted">
                  No countries found
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function CurrencySelect({
  name = "currency",
  defaultValue = "GBP",
}: {
  name?: string;
  defaultValue?: string;
}) {
  const initial = findCurrency(defaultValue) || CURRENCIES[0];
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(initial);

  return (
    <div className="relative">
      <label className="label-field">Preferred currency</label>
      <input type="hidden" name={name} value={selected.code} />
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="input-field flex items-center justify-between gap-2 text-left"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f4f6f8] text-sm font-semibold text-navy">
            {selected.symbol}
          </span>
          <span>{selected.code}</span>
          <span className="text-[12px] text-muted">{selected.name}</span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-muted" />
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close currency list"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-white shadow-[var(--shadow)]">
            <div className="max-h-56 overflow-y-auto p-1.5">
              {CURRENCIES.map((currency) => {
                const active = currency.code === selected.code;
                return (
                  <button
                    key={currency.code}
                    type="button"
                    onClick={() => {
                      setSelected(currency);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[0.875rem] transition",
                      active
                        ? "bg-navy text-white"
                        : "text-ink hover:bg-[#f4f6f8]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold",
                        active ? "bg-white/15 text-white" : "bg-[#f4f6f8] text-navy",
                      )}
                    >
                      {currency.symbol}
                    </span>
                    <span className="font-medium">{currency.code}</span>
                    <span
                      className={cn(
                        "text-[12px]",
                        active ? "text-white/70" : "text-muted",
                      )}
                    >
                      {currency.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
