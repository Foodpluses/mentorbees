"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { requestInterviewDetails } from "@/app/mentee/actions";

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
  { id: "names", label: "Company names" },
  { id: "industries", label: "Industries" },
  { id: "questions", label: "Interview questions" },
] as const;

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
  const [openLetter, setOpenLetter] = useState<string | null>(null);
  const [openIndustry, setOpenIndustry] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<Question | null>(null);

  const letters = useMemo(() => {
    const map = new Map<string, Company[]>();
    const needle = q.trim().toLowerCase();
    for (const company of companies) {
      if (needle && !company.name.toLowerCase().includes(needle)) continue;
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
      .map((industry) => ({
        ...industry,
        companies: industry.companies.filter((c) =>
          needle ? c.name.toLowerCase().includes(needle) : true,
        ),
      }))
      .filter(
        (industry) =>
          industry.companies.length > 0 &&
          (!needle ||
            industry.name.toLowerCase().includes(needle) ||
            industry.companies.length > 0),
      );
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
    <div className="space-y-5">
      {requested && (
        <div className="rounded-md border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
          Request sent. An admin will follow up with more interview detail.
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-md border border-line bg-[#f7f8fa] p-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-[5px] px-3 py-2 text-[12px] font-semibold transition sm:px-4",
                tab === item.id
                  ? "bg-white text-navy shadow-[0_1px_3px_rgba(12,20,34,0.08)]"
                  : "text-ink-soft hover:text-navy",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search"
          className="input-field sm:max-w-xs"
        />
      </div>

      {tab === "names" && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-ink-soft">
            View companies in alphabetical order
          </h2>
          {letters.length === 0 ? (
            <Empty label="No companies match your search." />
          ) : (
            letters.map(([letter, list]) => {
              const open = openLetter === letter;
              return (
                <div
                  key={letter}
                  className="overflow-hidden rounded-xl border border-line bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenLetter(open ? null : letter)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                  >
                    <span className="font-semibold text-navy">{letter}</span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        "text-muted transition",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  {open && (
                    <ul className="border-t border-line px-4 py-3">
                      {list.map((company) => (
                        <li
                          key={company.id}
                          className="flex items-center justify-between gap-3 border-b border-line/70 py-2.5 last:border-0"
                        >
                          <div>
                            <p className="text-sm font-medium text-navy">
                              {company.name}
                            </p>
                            <p className="text-[12px] text-muted">
                              {company.industry?.name || "General"}
                            </p>
                          </div>
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[12px] font-semibold text-navy"
                            >
                              Website
                            </a>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "industries" && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-ink-soft">
            View companies by industry type
          </h2>
          {filteredIndustries.length === 0 ? (
            <Empty label="No industries match your search." />
          ) : (
            filteredIndustries.map((industry) => {
              const open = openIndustry === industry.id;
              return (
                <div
                  key={industry.id}
                  className="overflow-hidden rounded-xl border border-line bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndustry(open ? null : industry.id)}
                    className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                  >
                    <span className="font-semibold text-navy">
                      {industry.name}
                    </span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        "text-muted transition",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  {open && (
                    <ul className="border-t border-line px-4 py-3">
                      {industry.companies.map((company) => (
                        <li
                          key={company.id}
                          className="border-b border-line/70 py-2.5 text-sm text-ink-soft last:border-0"
                        >
                          {company.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "questions" && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-ink-soft">
            Interview questions shared by the community
          </h2>
          {filteredQuestions.length === 0 ? (
            <Empty label="No interview questions match your search." />
          ) : (
            <div className="overflow-hidden rounded-xl border border-line bg-white">
              <div className="hidden grid-cols-[1.2fr_1fr_1fr_0.8fr_1fr] gap-3 border-b border-line bg-[#fafbfc] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted md:grid">
                <span>Company</span>
                <span>Upload date</span>
                <span>Interview date</span>
                <span>Questions</span>
                <span>More details</span>
              </div>
              <ul>
                {filteredQuestions.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-3 border-b border-line px-4 py-4 last:border-0 md:grid-cols-[1.2fr_1fr_1fr_0.8fr_1fr] md:items-center"
                  >
                    <div>
                      <p className="font-medium text-navy">{item.company.name}</p>
                      <p className="text-[12px] text-muted md:hidden">
                        {item.title}
                      </p>
                    </div>
                    <p className="text-sm text-ink-soft">
                      {formatDate(item.uploadedAt)}
                    </p>
                    <p className="text-sm text-ink-soft">
                      {item.interviewDate
                        ? formatDate(item.interviewDate)
                        : "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveQuestion(item)}
                      className="h-8 w-fit rounded-md bg-[#9b3b3b] px-3 text-[12px] font-semibold text-white"
                      style={{ color: "#ffffff" }}
                    >
                      Open
                    </button>
                    {item.extraDetailsLocked ? (
                      <form action={requestInterviewDetails}>
                        <input type="hidden" name="questionId" value={item.id} />
                        <button
                          type="submit"
                          className="h-8 w-fit rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
                          style={{ color: "#ffffff" }}
                        >
                          Request details
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveQuestion(item)}
                        className="h-8 w-fit rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
                      >
                        View details
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {activeQuestion && (
        <div className="fixed inset-0 z-[110]">
          <button
            type="button"
            className="absolute inset-0 bg-navy/40"
            aria-label="Close"
            onClick={() => setActiveQuestion(null)}
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-[var(--shadow)]">
            <div className="border-b border-line px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {activeQuestion.company.name}
              </p>
              <h3 className="mt-1 text-lg font-semibold text-navy">
                {activeQuestion.title}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-ink-soft">
              <p className="font-medium text-navy">Question</p>
              <p className="mt-1">{activeQuestion.prompt}</p>
              {activeQuestion.sampleAnswer && !activeQuestion.extraDetailsLocked ? (
                <>
                  <p className="mt-5 font-medium text-navy">Sample approach</p>
                  <p className="mt-1">{activeQuestion.sampleAnswer}</p>
                </>
              ) : (
                <div className="mt-5 rounded-md border border-line bg-[#fafbfc] p-4">
                  <p>
                    Extra interview notes are locked for this entry. Request
                    details from admin, or email{" "}
                    <a
                      href="mailto:admin@mentorbees.com"
                      className="font-semibold text-navy"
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
                      className="inline-flex h-9 items-center rounded-md bg-navy px-3 text-[12px] font-semibold text-white"
                      style={{ color: "#ffffff" }}
                    >
                      Request more details
                    </button>
                  </form>
                </div>
              )}
            </div>
            <div className="border-t border-line p-4">
              <button
                type="button"
                onClick={() => setActiveQuestion(null)}
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-line text-[13px] font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-[12px] text-muted">
        Looking for mentors instead?{" "}
        <Link href="/mentee/mentors" className="font-semibold text-navy">
          Browse mentors
        </Link>
      </p>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-6 text-sm text-ink-soft">
      {label}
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
