"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageSquare,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { startConversationWithMentor } from "@/app/interactions/actions";
import { StarRating } from "@/components/ui/StarRating";
import { rethrowRedirect } from "@/lib/action-result";
import { cn, formatMoney, initials } from "@/lib/utils";

export type MentorCardData = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  designation: string;
  companyWorked: string | null;
  bio: string;
  townCity: string | null;
  country: string | null;
  hourlyRate: number;
  rateCurrency: string;
  yearsExperience: number;
  isFeatured: boolean;
  skills: string[];
  technologies: string[];
  industries: string[];
  avgRating: number | null;
  reviewCount: number;
  completedSessions: number;
  weekdays: number[];
  matchScore: number | null;
  isOnline: boolean;
};

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SAVED_KEY = "mb_saved_mentors_v1";

const RATE_OPTIONS = [
  { value: "ALL", label: "Any rate" },
  { value: "0-50", label: "Under 50 / hr" },
  { value: "50-100", label: "50 – 100 / hr" },
  { value: "100-150", label: "100 – 150 / hr" },
  { value: "150+", label: "150+ / hr" },
] as const;

const EXP_OPTIONS = [
  { value: "ALL", label: "Any experience" },
  { value: "0-3", label: "0 – 3 years" },
  { value: "3-5", label: "3 – 5 years" },
  { value: "5-10", label: "5 – 10 years" },
  { value: "10+", label: "10+ years" },
] as const;

const RATING_OPTIONS = [
  { value: "ALL", label: "Any rating" },
  { value: "3", label: "3+ stars" },
  { value: "4", label: "4+ stars" },
  { value: "4.5", label: "4.5+ stars" },
] as const;

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="group relative inline-flex min-w-[148px] flex-1 flex-col gap-1 sm:flex-none">
      <span className="px-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full appearance-none rounded-xl border border-[#e4e1db] bg-[#faf9f7] py-2 pl-3 pr-9 text-[12.5px] font-semibold text-navy shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] transition hover:border-navy/25 focus:border-navy/40 focus:outline-none focus:ring-2 focus:ring-navy/10"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted transition group-hover:text-navy"
        />
      </span>
    </label>
  );
}

function matchesRate(rate: number, band: string) {
  if (band === "ALL") return true;
  if (band === "0-50") return rate < 50;
  if (band === "50-100") return rate >= 50 && rate < 100;
  if (band === "100-150") return rate >= 100 && rate < 150;
  if (band === "150+") return rate >= 150;
  return true;
}

function matchesExp(years: number, band: string) {
  if (band === "ALL") return true;
  if (band === "0-3") return years <= 3;
  if (band === "3-5") return years > 3 && years <= 5;
  if (band === "5-10") return years > 5 && years <= 10;
  if (band === "10+") return years > 10;
  return true;
}

export function MentorDirectoryClient({
  mentors,
  initialQuery = "",
  initialSavedOnly = false,
  showMatchSort = false,
  canMessage = false,
}: {
  mentors: MentorCardData[];
  initialQuery?: string;
  initialSavedOnly?: boolean;
  showMatchSort?: boolean;
  canMessage?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedSkill, setSelectedSkill] = useState("ALL");
  const [selectedIndustry, setSelectedIndustry] = useState("ALL");
  const [rateBand, setRateBand] = useState("ALL");
  const [expBand, setExpBand] = useState("ALL");
  const [ratingMin, setRatingMin] = useState("ALL");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlySaved, setOnlySaved] = useState(initialSavedOnly);
  const [sortBy, setSortBy] = useState<
    "featured" | "match" | "rating" | "experience" | "rate_asc"
  >(showMatchSort ? "match" : "featured");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [chatPending, setChatPending] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setOnlySaved(initialSavedOnly);
  }, [initialSavedOnly]);

  function toggleSaved(id: string) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function openChat(mentorProfileId: string) {
    if (!canMessage) return;
    setChatPending(mentorProfileId);
    const form = new FormData();
    form.set("mentorProfileId", mentorProfileId);
    try {
      await startConversationWithMentor(form);
    } catch (err) {
      rethrowRedirect(err);
      setChatPending(null);
    }
  }

  const skillOptions = useMemo(() => {
    const names = new Set<string>();
    for (const m of mentors) for (const s of m.skills) names.add(s);
    return [
      { value: "ALL", label: "All skills" },
      ...[...names].sort().map((name) => ({ value: name, label: name })),
    ];
  }, [mentors]);

  const industryOptions = useMemo(() => {
    const names = new Set<string>();
    for (const m of mentors) for (const i of m.industries) names.add(i);
    return [
      { value: "ALL", label: "All industries" },
      ...[...names].sort().map((name) => ({ value: name, label: name })),
    ];
  }, [mentors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minRating = ratingMin === "ALL" ? 0 : Number(ratingMin);
    const list = mentors.filter((m) => {
      if (onlySaved && !savedIds.includes(m.id)) return false;
      if (onlyAvailable && m.weekdays.length === 0) return false;
      if (selectedSkill !== "ALL" && !m.skills.includes(selectedSkill)) {
        return false;
      }
      if (
        selectedIndustry !== "ALL" &&
        !m.industries.includes(selectedIndustry)
      ) {
        return false;
      }
      if (!matchesRate(m.hourlyRate, rateBand)) return false;
      if (!matchesExp(m.yearsExperience, expBand)) return false;
      if (minRating > 0 && (m.avgRating ?? 0) < minRating) return false;
      if (!q) return true;
      const hay = [
        m.firstName,
        m.lastName,
        m.designation,
        m.companyWorked || "",
        m.bio,
        m.townCity || "",
        m.country || "",
        ...m.skills,
        ...m.technologies,
        ...m.industries,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "match") {
        const diff = (b.matchScore ?? -1) - (a.matchScore ?? -1);
        if (diff !== 0) return diff;
      }
      if (sortBy === "rating") {
        const diff = (b.avgRating ?? 0) - (a.avgRating ?? 0);
        if (diff !== 0) return diff;
      }
      if (sortBy === "experience") {
        return b.yearsExperience - a.yearsExperience;
      }
      if (sortBy === "rate_asc") {
        return a.hourlyRate - b.hourlyRate;
      }
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return (b.avgRating ?? 0) - (a.avgRating ?? 0);
    });
  }, [
    mentors,
    query,
    selectedSkill,
    selectedIndustry,
    rateBand,
    expBand,
    ratingMin,
    onlyAvailable,
    onlySaved,
    savedIds,
    sortBy,
  ]);

  const hasFilters =
    query ||
    selectedSkill !== "ALL" ||
    selectedIndustry !== "ALL" ||
    rateBand !== "ALL" ||
    expBand !== "ALL" ||
    ratingMin !== "ALL" ||
    onlyAvailable ||
    onlySaved;

  return (
    <div className="space-y-5">
      <div className="mb-tray p-1.5">
        <div className="mb-card space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, role, company, skill, or tech stack…"
                className="admin-input w-full !pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[12px] font-semibold transition",
                  onlyAvailable
                    ? "border-navy bg-navy text-white"
                    : "border-[#e4e1db] bg-[#faf9f7] text-ink-soft hover:border-navy/30 hover:text-navy",
                )}
                style={onlyAvailable ? { color: "#ffffff" } : undefined}
              >
                <CalendarClock size={13.5} />
                Open slots
              </button>

              <button
                type="button"
                onClick={() => setOnlySaved((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[12px] font-semibold transition",
                  onlySaved
                    ? "border-navy bg-navy text-white"
                    : "border-[#e4e1db] bg-[#faf9f7] text-ink-soft hover:border-navy/30 hover:text-navy",
                )}
                style={onlySaved ? { color: "#ffffff" } : undefined}
              >
                <Bookmark size={13} />
                Saved ({savedIds.length})
              </button>

              <div className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#e4e1db] bg-[#faf9f7] px-3 text-[12px] text-ink-soft">
                <SlidersHorizontal size={13} className="text-muted" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as
                        | "featured"
                        | "match"
                        | "rating"
                        | "experience"
                        | "rate_asc",
                    )
                  }
                  className="bg-transparent pr-1 font-semibold text-navy focus:outline-none"
                >
                  {showMatchSort ? (
                    <option value="match">Best match for you</option>
                  ) : null}
                  <option value="featured">Featured first</option>
                  <option value="rating">Highest rated</option>
                  <option value="experience">Most experienced</option>
                  <option value="rate_asc">Lowest hourly rate</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <FilterSelect
              label="Skill"
              value={selectedSkill}
              onChange={setSelectedSkill}
              options={skillOptions}
            />
            <FilterSelect
              label="Industry"
              value={selectedIndustry}
              onChange={setSelectedIndustry}
              options={industryOptions}
            />
            <FilterSelect
              label="Hourly rate"
              value={rateBand}
              onChange={setRateBand}
              options={[...RATE_OPTIONS]}
            />
            <FilterSelect
              label="Experience"
              value={expBand}
              onChange={setExpBand}
              options={[...EXP_OPTIONS]}
            />
            <FilterSelect
              label="Rating"
              value={ratingMin}
              onChange={setRatingMin}
              options={[...RATING_OPTIONS]}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 text-[12.5px] text-muted">
        <p>
          Showing{" "}
          <span className="font-semibold text-navy tabular-nums">
            {filtered.length}
          </span>{" "}
          vetted mentor{filtered.length === 1 ? "" : "s"}
          {onlySaved ? " · saved" : ""}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSkill("ALL");
              setSelectedIndustry("ALL");
              setRateBand("ALL");
              setExpBand("ALL");
              setRatingMin("ALL");
              setOnlyAvailable(false);
              setOnlySaved(false);
            }}
            className="font-semibold text-navy hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="mb-tray p-1.5">
          <div className="mb-card p-10 text-center">
            <p className="font-display text-2xl text-navy">
              No mentors match those filters
            </p>
            <p className="mt-1.5 text-[13.5px] text-ink-soft">
              Try clearing a filter or broadening your search term.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mentor) => {
            const saved = savedIds.includes(mentor.id);
            return (
              <div key={mentor.id} className="mb-tray p-1.5">
                <article className="mb-card mb-card-interactive relative flex h-full flex-col p-5 pt-7">
                  <span
                    className={cn(
                      "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
                      mentor.isOnline
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-[#e4e1db] bg-[#f4f2ee] text-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        mentor.isOnline ? "bg-emerald-500" : "bg-[#b8b3a9]",
                      )}
                      aria-hidden
                    />
                    {mentor.isOnline ? "Online" : "Offline"}
                  </span>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-[13px] font-semibold tracking-wide text-white shadow-[0_6px_16px_rgba(20,28,44,0.18)]"
                        style={{ color: "#ffffff" }}
                      >
                        {initials(mentor.firstName, mentor.lastName)}
                        <span
                          className={cn(
                            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white",
                            mentor.isOnline ? "bg-emerald-500" : "bg-[#c5c0b6]",
                          )}
                          aria-hidden
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="truncate text-[15.5px] font-semibold text-navy">
                            {mentor.firstName} {mentor.lastName.charAt(0)}.
                          </h2>
                          <CheckCircle2
                            size={13.5}
                            className="shrink-0 text-emerald-600"
                            aria-label="Verified mentor"
                          />
                        </div>
                        <p className="truncate text-[12.5px] text-ink-soft">
                          {mentor.designation}
                        </p>
                        <div className="mt-1.5">
                          <StarRating
                            value={mentor.avgRating}
                            reviewCount={mentor.reviewCount}
                            showValue
                            size={13}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {canMessage ? (
                        <button
                          type="button"
                          disabled={chatPending === mentor.id}
                          onClick={() => openChat(mentor.id)}
                          title="Chat with mentor"
                          aria-label="Chat with mentor"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e4e1db] bg-[#faf9f7] text-muted transition hover:border-navy/30 hover:text-navy disabled:opacity-60"
                        >
                          <MessageSquare size={13.5} />
                        </button>
                      ) : (
                        <Link
                          href={`/login?next=/mentors/${mentor.id}`}
                          title="Sign in to chat"
                          aria-label="Sign in to chat"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e4e1db] bg-[#faf9f7] text-muted transition hover:border-navy/30 hover:text-navy"
                        >
                          <MessageSquare size={13.5} />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSaved(mentor.id)}
                        title={saved ? "Remove from saved" : "Save mentor"}
                        aria-label={saved ? "Remove from saved" : "Save mentor"}
                        className={cn(
                          "inline-flex h-8 w-8 items-center justify-center rounded-full border transition",
                          saved
                            ? "border-honey bg-honey/15 text-navy"
                            : "border-[#e4e1db] bg-[#faf9f7] text-muted hover:border-navy/30 hover:text-navy",
                        )}
                      >
                        <Bookmark
                          size={13.5}
                          className={saved ? "fill-honey text-honey-deep" : ""}
                        />
                      </button>
                    </div>
                  </div>

                  {(mentor.matchScore !== null && mentor.matchScore > 0) ||
                  mentor.isFeatured ? (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {mentor.matchScore !== null && mentor.matchScore > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {mentor.matchScore}% skill match
                        </span>
                      ) : null}
                      {mentor.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-honey/20 px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                          <Award size={11} />
                          Featured
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                    {mentor.companyWorked ? (
                      <span className="inline-flex items-center gap-1 text-ink-soft">
                        <Briefcase size={12} className="text-muted" />
                        {mentor.companyWorked}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {[mentor.townCity, mentor.country]
                        .filter(Boolean)
                        .join(", ") || "Remote"}
                    </span>
                    {mentor.yearsExperience > 0 ? (
                      <span>{mentor.yearsExperience}y exp</span>
                    ) : null}
                  </div>

                  <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-ink-soft">
                    {mentor.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {mentor.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[#e8e5df] bg-[#faf9f7] px-2.5 py-0.5 text-[11px] font-medium text-navy"
                      >
                        {skill}
                      </span>
                    ))}
                    {mentor.technologies.slice(0, 2).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[#f2f0ec] px-2.5 py-0.5 text-[11px] font-medium text-ink-soft"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {mentor.weekdays.length > 0 ? (
                    <div className="mt-3.5 flex items-center gap-1.5 text-[11px] text-muted">
                      <CalendarClock size={12} className="shrink-0" />
                      <div className="flex flex-wrap gap-1">
                        {mentor.weekdays.slice(0, 5).map((d) => (
                          <span
                            key={d}
                            className="rounded bg-[#f4f2ee] px-1.5 py-0.5 font-medium text-navy"
                          >
                            {WEEKDAY_SHORT[d]}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5">
                    <div>
                      <p className="text-[15px] font-semibold tabular-nums text-navy">
                        {formatMoney(mentor.hourlyRate, mentor.rateCurrency)}
                        <span className="text-[11.5px] font-normal text-muted">
                          {" "}
                          / hr
                        </span>
                      </p>
                      <p className="text-[11px] text-muted">
                        {mentor.completedSessions > 0
                          ? `${mentor.completedSessions} sessions completed`
                          : "Included with plan slots"}
                      </p>
                    </div>
                    <Link
                      href={`/mentors/${mentor.id}`}
                      className="btn-primary !h-9 !px-4 text-[12.5px]"
                      style={{ color: "#ffffff" }}
                    >
                      Hire
                      <ArrowUpRight size={13.5} />
                    </Link>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
