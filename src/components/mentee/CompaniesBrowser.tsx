"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  Lock,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { requestInterviewDetails } from "@/app/mentee/actions";
import { StatusPill } from "@/components/ui/Surface";

type Company = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  industry: { id: string; name: string } | null;
};

type IndustryGroup = {
  id: string;
  name: string;
  companies: { id: string; name: string; slug: string }[];
};

type Question = {
  id: string;
  title: string;
  prompt: string;
  sampleAnswer: string | null;
  interviewDate: string | null;
  uploadedAt: string;
  extraDetailsLocked: boolean;
  company: { id: string; name: string };
};

const tabs = [
  { id: "names", label: "Company directory" },
  { id: "industries", label: "By industry" },
  { id: "questions", label: "Interview questions" },
] as const;

function monogram(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function CompaniesBrowser({
  companies,
  industries,
  questions,
  initialTab = "names",
  requested = false,
}: {
  companies: Company[];
  industries: IndustryGroup[];
  questions: Question[];
  initialTab?: string;
  requested?: boolean;
}) {
  const start =
    tabs.find((t) => t.id === initialTab)?.id || ("names" as const);
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>(start);
  const [q, setQ] = useState("");
  const [openLetter, setOpenLetter] = useState<string | null>(
    companies[0]?.name.charAt(0).toUpperCase() ?? null,
  );
  const [openIndustry, setOpenIndustry] = useState<string | null>(
    industries[0]?.id ?? null,
  );
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);

  const letters = useMemo(() => {
    const map = new Map<string, Company[]>();
    const needle = q.trim().toLowerCase();
    for (const company of companies) {
      if (
        needle &&
        !company.name.toLowerCase().includes(needle) &&
        !(company.industry?.name.toLowerCase().includes(needle) ?? false)
      ) {
        continue;
      }
      const letter = company.name.charAt(0).toUpperCase();
      const list = map.get(letter) || [];
      list.push(company);
      map.set(letter, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [companies, q]);

  const filteredIndustries = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return industries
      .map((industry) => {
        const indMatch = needle
          ? industry.name.toLowerCase().includes(needle)
          : true;
        return {
          ...industry,
          companies: indMatch
            ? industry.companies
            : industry.companies.filter((c) =>
                c.name.toLowerCase().includes(needle),
              ),
        };
      })
      .filter((industry) => industry.companies.length > 0);
  }, [industries, q]);

  const filteredQuestions = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return questions;
    return questions.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        item.company.name.toLowerCase().includes(needle) ||
        item.prompt.toLowerCase().includes(needle),
    );
  }, [questions, q]);

  return (
    <div className="mb-in space-y-4" style={{ ["--mb-delay" as string]: "90ms" }}>
      {requested && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-success/20 bg-[#e6f4ed] px-4 py-3 text-[13px] font-medium text-[#17593c]">
          <CheckCircle2 size={15} />
          Request sent. An admin will follow up with additional interview notes.
        </div>
      )}

      {/* Control tray: segmented tabs + search */}
      <div className="mb-tray">
        <div className="mb-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1 rounded-full bg-[#f2f0ec] p-1">
            {tabs.map((item) => {
              const count =
                item.id === "names"
                  ? companies.length
                  : item.id === "industries"
                    ? industries.length
                    : questions.length;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition",
                    active
                      ? "bg-[#141c2c] text-white shadow-[0_1px_2px_rgba(12,18,30,0.18)]"
                      : "text-ink-soft hover:text-navy",
                  )}
                  style={active ? { color: "#ffffff" } : undefined}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10.5px] tabular-nums",
                      active
                        ? "bg-white/15 text-white/90"
                        : "bg-white/80 text-muted",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                tab === "questions"
                  ? "Search questions or companies…"
                  : "Filter companies or sectors…"
              }
              className="h-9 w-full rounded-full border border-[#e4e1db] bg-[#faf9f7] pr-8 pl-9 text-[13px] text-navy outline-none transition placeholder:text-muted focus:border-navy/35 focus:bg-white"
            />
            {q ? (
              <button
                type="button"
                onClick={() => setQ("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-[#f2f0ec] hover:text-navy"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Tab 1: Alphabetical company directory */}
      {tab === "names" && (
        <div className="space-y-3">
          {letters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {letters.map(([letter, list]) => {
                const active = openLetter === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => setOpenLetter(active ? null : letter)}
                    className={cn(
                      "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-full border px-2.5 text-[12px] font-semibold transition",
                      active
                        ? "border-[#141c2c] bg-[#141c2c] text-white"
                        : "border-[#e4e1db] bg-white text-ink-soft hover:border-navy/25 hover:text-navy",
                    )}
                    style={active ? { color: "#ffffff" } : undefined}
                  >
                    {letter}
                    <span
                      className={cn(
                        "text-[10px] tabular-nums",
                        active ? "text-white/70" : "text-muted",
                      )}
                    >
                      {list.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {letters.length === 0 ? (
            <Empty label="No companies match your search." />
          ) : (
            <div className="mb-tray space-y-1.5">
              {letters.map(([letter, list]) => {
                const open = openLetter === letter || Boolean(q.trim());
                return (
                  <div key={letter} className="mb-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenLetter(open ? null : letter)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-[#faf9f7]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#f2f0ec] font-display text-[15px] font-semibold text-navy">
                          {letter}
                        </span>
                        <span className="text-[13px] font-semibold text-navy">
                          {list.length}{" "}
                          {list.length === 1 ? "company" : "companies"}
                        </span>
                      </div>
                      <ChevronDown
                        size={15}
                        className={cn(
                          "text-muted transition duration-200",
                          open && "rotate-180 text-navy",
                        )}
                      />
                    </button>
                    {open && (
                      <div className="grid gap-2 border-t border-[#ece9e3] bg-[#faf9f7]/55 p-3 sm:grid-cols-2">
                        {list.map((company) => (
                          <div
                            key={company.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-[#ece9e3] bg-white px-3.5 py-2.5 transition hover:border-navy/20"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f0ec] text-[11px] font-bold text-navy">
                                {monogram(company.name)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[13.5px] font-semibold text-navy">
                                  {company.name}
                                </p>
                                <p className="truncate text-[11.5px] text-muted">
                                  {company.industry?.name || "General"}
                                </p>
                              </div>
                            </div>
                            {company.website ? (
                              <a
                                href={company.website}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-2.5 text-[11.5px] font-semibold text-navy transition hover:border-navy/30 hover:bg-white"
                              >
                                Site
                                <ArrowUpRight size={11.5} />
                              </a>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: By industry */}
      {tab === "industries" && (
        <div className="space-y-2">
          {filteredIndustries.length === 0 ? (
            <Empty label="No industries match your search." />
          ) : (
            <div className="mb-tray space-y-1.5">
              {filteredIndustries.map((industry) => {
                const open = openIndustry === industry.id || Boolean(q.trim());
                return (
                  <div key={industry.id} className="mb-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenIndustry(open ? null : industry.id)
                      }
                      className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-[#faf9f7]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#fbf5e4] text-honey-deep">
                          <Building2 size={14} />
                        </span>
                        <span className="text-[13.5px] font-semibold text-navy">
                          {industry.name}
                        </span>
                        <span className="rounded-full bg-[#f2f0ec] px-2 py-0.5 text-[11px] font-semibold text-ink-soft tabular-nums">
                          {industry.companies.length}
                        </span>
                      </div>
                      <ChevronDown
                        size={15}
                        className={cn(
                          "text-muted transition duration-200",
                          open && "rotate-180 text-navy",
                        )}
                      />
                    </button>
                    {open && (
                      <div className="flex flex-wrap gap-2 border-t border-[#ece9e3] bg-[#faf9f7]/55 p-3.5">
                        {industry.companies.map((company) => (
                          <span
                            key={company.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#e8e5df] bg-white px-3 py-1.5 text-[12.5px] font-medium text-navy"
                          >
                            <span className="size-1.5 rounded-full bg-honey" />
                            {company.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Interview questions */}
      {tab === "questions" && (
        <div>
          {filteredQuestions.length === 0 ? (
            <Empty label="No interview questions match your search." />
          ) : (
            <div className="mb-tray">
              <div className="mb-card overflow-hidden">
                <div className="hidden grid-cols-[1.35fr_0.9fr_0.9fr_1.15fr] gap-3 border-b border-[#ece9e3] bg-[#faf9f7] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted md:grid">
                  <span>Company & topic</span>
                  <span>Uploaded</span>
                  <span>Interview date</span>
                  <span className="text-right">Actions</span>
                </div>
                <ul className="divide-y divide-[#ece9e3]">
                  {filteredQuestions.map((item) => (
                    <li
                      key={item.id}
                      className="grid gap-3 px-4 py-3.5 transition hover:bg-[#faf9f7]/80 md:grid-cols-[1.35fr_0.9fr_0.9fr_1.15fr] md:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f0ec] text-[11px] font-bold text-navy">
                          {monogram(item.company.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold text-navy">
                            {item.company.name}
                          </p>
                          <p className="truncate text-[12px] text-ink-soft">
                            {item.title}
                          </p>
                        </div>
                      </div>

                      <p className="text-[12.5px] text-ink-soft tabular-nums">
                        {formatDate(item.uploadedAt)}
                      </p>

                      <p className="text-[12.5px] text-ink-soft tabular-nums">
                        {item.interviewDate
                          ? formatDate(item.interviewDate)
                          : "—"}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveQuestion(item)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3 text-[12px] font-semibold text-navy transition hover:border-navy/30 hover:bg-[#f6f4f0]"
                        >
                          <FileText size={12.5} />
                          Read
                        </button>
                        {item.extraDetailsLocked ? (
                          <form action={requestInterviewDetails}>
                            <input
                              type="hidden"
                              name="questionId"
                              value={item.id}
                            />
                            <button
                              type="submit"
                              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#141c2c] px-3 text-[12px] font-semibold text-white transition hover:bg-navy-deep"
                              style={{ color: "#ffffff" }}
                            >
                              <Lock size={11.5} />
                              Request notes
                            </button>
                          </form>
                        ) : (
                          <StatusPill tone="success">Unlocked</StatusPill>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Slide-over drawer for reading question details */}
      {activeQuestion && (
        <div className="fixed inset-0 z-[110]">
          <button
            type="button"
            className="absolute inset-0 bg-[#0b111d]/40 backdrop-blur-[2px]"
            aria-label="Close"
            onClick={() => setActiveQuestion(null)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-[#e8e5df] bg-white shadow-[var(--shadow)] sm:inset-y-2 sm:right-2 sm:rounded-2xl sm:border">
            <div className="flex items-start justify-between gap-3 border-b border-[#ece9e3] px-5 py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {activeQuestion.company.name}
                </p>
                <h3 className="mt-1 font-display text-[1.45rem] leading-tight text-navy">
                  {activeQuestion.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuestion(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e4e1db] bg-[#faf9f7] text-ink-soft hover:text-navy"
                aria-label="Close drawer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-[13.5px] leading-relaxed text-ink-soft">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Interview prompt
                </p>
                <p className="mt-2 rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-3.5 text-navy">
                  {activeQuestion.prompt}
                </p>
              </div>
              {activeQuestion.sampleAnswer &&
              !activeQuestion.extraDetailsLocked ? (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                    Sample approach
                  </p>
                  <p className="mt-2 whitespace-pre-line text-ink-soft">
                    {activeQuestion.sampleAnswer}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4">
                  <div className="flex items-center gap-2">
                    <Lock size={13.5} className="text-honey-deep" />
                    <p className="text-[13px] font-semibold text-navy">
                      Extra notes locked
                    </p>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-ink-soft">
                    Request additional interviewer notes from our team, or email{" "}
                    <a
                      href="mailto:admin@mentorbees.com"
                      className="font-semibold text-navy underline underline-offset-2"
                    >
                      admin@mentorbees.com
                    </a>
                    .
                  </p>
                  <form action={requestInterviewDetails} className="mt-3">
                    <input
                      type="hidden"
                      name="questionId"
                      value={activeQuestion.id}
                    />
                    <button
                      type="submit"
                      className="inline-flex h-8.5 items-center rounded-full bg-navy px-4 text-[12px] font-semibold text-white hover:bg-navy-deep"
                      style={{ color: "#ffffff" }}
                    >
                      Request more details
                    </button>
                  </form>
                </div>
              )}
            </div>
            <div className="border-t border-[#ece9e3] bg-[#faf9f7] p-3.5 sm:rounded-b-2xl">
              <button
                type="button"
                onClick={() => setActiveQuestion(null)}
                className="inline-flex h-9 w-full items-center justify-center rounded-full border border-[#e4e1db] bg-white text-[13px] font-semibold text-navy hover:bg-[#f6f4f0]"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      <p className="text-[12.5px] text-muted">
        Want 1-on-1 prep for one of these employers?{" "}
        <Link
          href="/mentee/mentors"
          className="font-semibold text-navy underline-offset-2 hover:underline"
        >
          Browse mentors
        </Link>
      </p>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="mb-tray">
      <div className="mb-card p-10 text-center text-[13px] text-ink-soft">
        {label}
      </div>
    </div>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
