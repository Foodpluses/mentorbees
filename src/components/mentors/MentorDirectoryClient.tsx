"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
};

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SAVED_KEY = "mb_saved_mentors_v1";

export function MentorDirectoryClient({
  mentors,
  initialQuery = "",
  showMatchSort = false,
}: {
  mentors: MentorCardData[];
  initialQuery?: string;
  showMatchSort?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedSkill, setSelectedSkill] = useState<string>("ALL");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState<
    "featured" | "match" | "rating" | "experience" | "rate_asc"
  >(showMatchSort ? "match" : "featured");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
    } catch {
      // ignore storage issues
    }
  }, []);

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

  // Top skills across available mentors for quick pill filters
  const topSkills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of mentors) {
      for (const s of m.skills) {
        counts.set(s, (counts.get(s) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);
  }, [mentors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = mentors.filter((m) => {
      if (onlySaved && !savedIds.includes(m.id)) return false;
      if (onlyAvailable && m.weekdays.length === 0) return false;
      if (selectedSkill !== "ALL" && !m.skills.includes(selectedSkill)) {
        return false;
      }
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
  }, [mentors, query, selectedSkill, onlyAvailable, onlySaved, savedIds, sortBy]);

  return (
    <div className="space-y-5">
      {/* Control bar inside recessed warm tray */}
      <div className="mb-tray p-1.5">
        <div className="mb-card space-y-3.5 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition",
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
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12px] font-semibold transition",
                  onlySaved
                    ? "border-navy bg-navy text-white"
                    : "border-[#e4e1db] bg-[#faf9f7] text-ink-soft hover:border-navy/30 hover:text-navy",
                )}
                style={onlySaved ? { color: "#ffffff" } : undefined}
              >
                <Bookmark size={13} />
                Saved ({savedIds.length})
              </button>

              <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-3 text-[12px] text-ink-soft">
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

          {topSkills.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => setSelectedSkill("ALL")}
                className={cn(
                  "rounded-full px-3 py-1 text-[11.5px] font-semibold transition",
                  selectedSkill === "ALL"
                    ? "bg-navy text-white"
                    : "bg-[#f2f0ec] text-ink-soft hover:bg-[#e8e5df] hover:text-navy",
                )}
                style={selectedSkill === "ALL" ? { color: "#ffffff" } : undefined}
              >
                All specialties ({mentors.length})
              </button>
              {topSkills.map((skill) => {
                const active = selectedSkill === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() =>
                      setSelectedSkill(active ? "ALL" : skill)
                    }
                    className={cn(
                      "rounded-full px-3 py-1 text-[11.5px] font-medium transition",
                      active
                        ? "bg-navy text-white"
                        : "bg-[#f2f0ec] text-ink-soft hover:bg-[#e8e5df] hover:text-navy",
                    )}
                    style={active ? { color: "#ffffff" } : undefined}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between px-1 text-[12.5px] text-muted">
        <p>
          Showing{" "}
          <span className="font-semibold text-navy tabular-nums">
            {filtered.length}
          </span>{" "}
          vetted mentor{filtered.length === 1 ? "" : "s"}
        </p>
        {(query || selectedSkill !== "ALL" || onlyAvailable || onlySaved) ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedSkill("ALL");
              setOnlyAvailable(false);
              setOnlySaved(false);
            }}
            className="font-semibold text-navy hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {/* Mentor Grid */}
      {filtered.length === 0 ? (
        <div className="mb-tray p-1.5">
          <div className="mb-card p-10 text-center">
            <p className="font-display text-2xl text-navy">
              No mentors match those filters
            </p>
            <p className="mt-1.5 text-[13.5px] text-ink-soft">
              Try clearing a specialty filter or broadening your search term.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mentor) => {
            const saved = savedIds.includes(mentor.id);
            return (
              <div key={mentor.id} className="mb-tray p-1.5">
                <article className="mb-card mb-card-interactive flex h-full flex-col p-5">
                  {/* Top identity row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-[13px] font-semibold tracking-wide text-white shadow-[0_6px_16px_rgba(20,28,44,0.18)]"
                        style={{ color: "#ffffff" }}
                      >
                        {initials(mentor.firstName, mentor.lastName)}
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
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaved(mentor.id)}
                      title={saved ? "Remove from saved" : "Save mentor"}
                      aria-label={saved ? "Remove from saved" : "Save mentor"}
                      className={cn(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition",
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

                  {/* Badges row: Match %, Featured, Rating */}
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
                    {mentor.avgRating !== null ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f2ee] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-navy">
                        <Star
                          size={11}
                          className="fill-honey text-honey-deep"
                        />
                        {mentor.avgRating.toFixed(1)} ({mentor.reviewCount})
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#f4f2ee] px-2.5 py-0.5 text-[11px] font-medium text-muted">
                        New mentor
                      </span>
                    )}
                  </div>

                  {/* Metadata line */}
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

                  {/* Bio */}
                  <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-ink-soft">
                    {mentor.bio}
                  </p>

                  {/* Skills & Tech pills */}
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

                  {/* Weekly availability pills */}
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

                  {/* Footer: rate + CTA */}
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
                      View &amp; book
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
