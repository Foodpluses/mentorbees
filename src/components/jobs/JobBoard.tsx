"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileText,
  MessageSquare,
  Paperclip,
  Search,
  Send,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { expressJobInterest } from "@/app/interactions/actions";
import { RightSidePanel } from "@/components/ui/RightSidePanel";
import { isInlineViewable } from "@/lib/uploads-client";
import { cn } from "@/lib/utils";

export type JobBoardPost = {
  id: string;
  title: string;
  description: string;
  duration: string | null;
  status: string;
  createdAt: string;
  postedBy: { id: string; firstName: string; lastName: string };
  skills: { name: string }[];
  technologies: { name: string }[];
  industries: { name: string }[];
  attachments: {
    id: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
    sizeBytes: number;
  }[];
  applicantCount: number;
  interestStatus: string | null;
  isOwn: boolean;
};

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function relativeDate(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusLabel(status: string) {
  if (status === "OPEN") return "Open";
  if (status === "IN_PROGRESS") return "Mentor hired";
  return "Closed";
}

function AttachmentPreview({ file }: { file: JobBoardPost["attachments"][number] }) {
  if (file.mimeType.startsWith("image/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={file.fileUrl}
        alt={file.fileName}
        className="max-h-[420px] w-full rounded-xl border border-[#ece9e3] bg-[#f4f2ee] object-contain"
      />
    );
  }
  if (file.mimeType === "application/pdf" || file.fileName.toLowerCase().endsWith(".pdf")) {
    return (
      <iframe
        title={file.fileName}
        src={file.fileUrl}
        className="h-[min(60vh,520px)] w-full rounded-xl border border-[#ece9e3] bg-white"
      />
    );
  }
  return (
    <iframe
      title={file.fileName}
      src={file.fileUrl}
      className="h-[240px] w-full rounded-xl border border-[#ece9e3] bg-white"
    />
  );
}

export function JobBoard({
  posts,
  viewer,
  initialPostId,
}: {
  posts: JobBoardPost[];
  viewer: "mentor" | "mentee" | "guest" | "member";
  initialPostId?: string;
}) {
  const [query, setQuery] = useState("");
  const [tech, setTech] = useState("ALL");
  const [filter, setFilter] = useState<"open" | "all" | "applied">(
    viewer === "mentor" ? "open" : "all",
  );
  const [activeId, setActiveId] = useState<string | null>(initialPostId || null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [local, setLocal] = useState<Record<string, { status: string; conversationId?: string }>>({});

  const techOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      for (const t of p.technologies) set.add(t.name);
      for (const s of p.skills) set.add(s.name);
    }
    return [...set].sort();
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (filter === "open" && p.status !== "OPEN") return false;
      if (filter === "applied" && !(local[p.id]?.status || p.interestStatus)) return false;
      if (
        tech !== "ALL" &&
        !p.technologies.some((t) => t.name === tech) &&
        !p.skills.some((s) => s.name === tech)
      ) {
        return false;
      }
      if (!q) return true;
      return [
        p.title,
        p.description,
        p.postedBy.firstName,
        ...p.technologies.map((t) => t.name),
        ...p.skills.map((s) => s.name),
        ...p.industries.map((i) => i.name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [posts, query, tech, filter, local]);

  const active = posts.find((p) => p.id === activeId) || null;
  const activeInterest = active ? local[active.id]?.status || active.interestStatus : null;
  const activeConversation = active ? local[active.id]?.conversationId : undefined;

  function openPost(id: string) {
    setActiveId(id);
    setPreviewId(null);
    setMessage("");
    setError("");
  }

  function apply() {
    if (!active) return;
    setError("");
    const form = new FormData();
    form.set("jobPostId", active.id);
    form.set("message", message);
    startTransition(async () => {
      const result = await expressJobInterest(form);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setLocal((prev) => ({
        ...prev,
        [active.id]: { status: "PENDING", conversationId: result.conversationId },
      }));
    });
  }

  return (
    <div className="space-y-5">
      <div className="mb-tray p-1.5">
        <div className="mb-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs by subject, skill, or technology…"
              className="admin-input w-full !pl-10"
            />
          </div>
          <select
            value={tech}
            onChange={(e) => setTech(e.target.value)}
            className="h-10 rounded-xl border border-[#e4e1db] bg-[#faf9f7] px-3 text-[12.5px] font-semibold text-navy"
            aria-label="Technology or skill"
          >
            <option value="ALL">All technologies</option>
            {techOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-full border border-[#e4e1db] bg-[#faf9f7] p-1">
            {(
              [
                { id: "open", label: "Open" },
                { id: "all", label: "All" },
                ...(viewer === "mentor" ? [{ id: "applied", label: "My applications" }] : []),
              ] as { id: "open" | "all" | "applied"; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[12px] font-semibold transition",
                  filter === tab.id ? "bg-navy text-white" : "text-ink-soft hover:text-navy",
                )}
                style={filter === tab.id ? { color: "#ffffff" } : undefined}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="px-1 text-[12.5px] text-muted">
        Showing <span className="font-semibold text-navy">{filtered.length}</span>{" "}
        request{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="mb-tray p-1.5">
          <div className="mb-card p-10 text-center">
            <p className="font-display text-2xl text-navy">No jobs match</p>
            <p className="mt-1.5 text-[13.5px] text-ink-soft">
              Try another search or switch the status filter.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((post) => {
            const interest = local[post.id]?.status || post.interestStatus;
            const tags = [
              ...post.technologies.map((t) => t.name),
              ...post.skills.map((s) => s.name),
            ].slice(0, 4);
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => openPost(post.id)}
                className="mb-tray group block p-1.5 text-left"
              >
                <article className="mb-card mb-card-interactive flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-[12px] font-semibold text-white"
                        style={{ color: "#ffffff" }}
                      >
                        {post.postedBy.firstName.charAt(0)}
                        {post.postedBy.lastName.charAt(0)}
                      </span>
                      <div>
                        <p className="text-[12.5px] font-medium text-navy">
                          {post.postedBy.firstName} {post.postedBy.lastName.charAt(0)}.
                        </p>
                        <p className="text-[11.5px] text-muted">{relativeDate(post.createdAt)}</p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        post.status === "OPEN"
                          ? "bg-emerald-50 text-emerald-800"
                          : post.status === "IN_PROGRESS"
                            ? "bg-honey/20 text-navy"
                            : "bg-[#f2f0ec] text-muted",
                      )}
                    >
                      {statusLabel(post.status)}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[1.45rem] leading-snug text-navy">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-[13.5px] leading-relaxed text-ink-soft">
                    {post.description}
                  </p>

                  {tags.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#e8e5df] bg-[#faf9f7] px-2.5 py-0.5 text-[11px] font-medium text-navy"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5 text-[12px] text-muted">
                    <div className="flex flex-wrap items-center gap-3">
                      {post.duration ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock3 size={12} />
                          {post.duration}
                        </span>
                      ) : null}
                      {post.attachments.length > 0 ? (
                        <span className="inline-flex items-center gap-1">
                          <Paperclip size={12} />
                          {post.attachments.length}
                        </span>
                      ) : null}
                      <span>
                        {post.applicantCount} applicant{post.applicantCount === 1 ? "" : "s"}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-navy">
                      {interest
                        ? interest === "ACCEPTED"
                          ? "Hired"
                          : interest === "DECLINED"
                            ? "Not selected"
                            : "Applied"
                        : viewer === "mentor" && post.status === "OPEN" && !post.isOwn
                          ? "View & apply"
                          : "View details"}
                      <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              </button>
            );
          })}
        </div>
      )}

      <RightSidePanel
        open={Boolean(active)}
        onClose={() => {
          setActiveId(null);
          setPreviewId(null);
        }}
        title={active?.title || "Job"}
        subline={
          active
            ? `${active.postedBy.firstName} ${active.postedBy.lastName} · ${relativeDate(active.createdAt)}`
            : undefined
        }
        widthClass="max-w-2xl"
        footer={
          active ? (
            viewer === "mentor" && !active.isOwn ? (
              activeInterest ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy">
                    <CheckCircle2 size={15} className="text-emerald-600" />
                    {activeInterest === "ACCEPTED"
                      ? "You were hired for this job"
                      : activeInterest === "DECLINED"
                        ? "The mentee chose another mentor"
                        : "Application sent — waiting for the mentee"}
                  </p>
                  <Link
                    href={
                      activeConversation
                        ? `/mentor/messages?c=${activeConversation}`
                        : "/mentor/messages"
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-4 text-[12.5px] font-semibold text-navy"
                  >
                    <MessageSquare size={13} />
                    Open chat
                  </Link>
                </div>
              ) : active.status === "OPEN" ? (
                <div className="space-y-2.5">
                  <label className="text-[12px] font-semibold text-navy">
                    Application note
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    className="input-field !h-auto py-2.5"
                    placeholder="Briefly explain how you can help. Keep contact details off the platform."
                  />
                  {error ? <p className="text-[12px] text-danger">{error}</p> : null}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={apply}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-5 text-[13px] font-semibold text-white disabled:opacity-60"
                    style={{ color: "#ffffff" }}
                  >
                    <Send size={14} />
                    {pending ? "Sending application…" : "Apply for this job"}
                  </button>
                </div>
              ) : (
                <p className="text-[13px] text-ink-soft">
                  This job is no longer accepting applications.
                </p>
              )
            ) : viewer === "guest" ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-ink-soft">
                  Mentors can apply after signing in.
                </p>
                <Link
                  href={`/login?next=/posts?job=${active.id}`}
                  className="inline-flex h-10 items-center rounded-full bg-navy px-5 text-[13px] font-semibold text-white"
                  style={{ color: "#ffffff" }}
                >
                  Sign in to apply
                </Link>
              </div>
            ) : viewer === "mentee" && active.isOwn ? (
              <Link
                href="/mentee/posts"
                className="inline-flex h-10 items-center rounded-full bg-navy px-5 text-[13px] font-semibold text-white"
                style={{ color: "#ffffff" }}
              >
                Review applicants
              </Link>
            ) : active.isOwn ? (
              <p className="text-[13px] text-ink-soft">This is your post.</p>
            ) : null
          ) : null
        }
      >
        {active ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11.5px] font-semibold",
                  active.status === "OPEN"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-honey/20 text-navy",
                )}
              >
                {statusLabel(active.status)}
              </span>
              {active.duration ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f2ee] px-2.5 py-1 text-[11.5px] font-semibold text-navy">
                  <Clock3 size={12} />
                  {active.duration}
                </span>
              ) : null}
              {[
                ...active.technologies.map((t) => t.name),
                ...active.skills.map((s) => s.name),
                ...active.industries.map((i) => i.name),
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#e4e1db] px-2.5 py-1 text-[11.5px] font-medium text-ink-soft"
                >
                  {tag}
                </span>
              ))}
            </div>

            <section>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-soft">
                {active.description}
              </p>
            </section>

            <section>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Attachments ({active.attachments.length})
              </p>
              {active.attachments.length === 0 ? (
                <p className="mt-2 text-[13px] text-ink-soft">No files attached.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {active.attachments.map((file) => {
                    const selected = previewId === file.id;
                    const viewable = isInlineViewable(file.mimeType, file.fileName);
                    return (
                      <li
                        key={file.id}
                        className={cn(
                          "rounded-xl border px-3 py-3",
                          selected ? "border-navy bg-[#f7f8fa]" : "border-[#ece9e3] bg-white",
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <FileText size={16} className="shrink-0 text-navy" />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-semibold text-navy">
                                {file.fileName}
                              </p>
                              <p className="text-[11.5px] text-muted">
                                {formatBytes(file.sizeBytes)}
                                {!viewable ? " · download to open" : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {viewable ? (
                              <button
                                type="button"
                                onClick={() => setPreviewId(selected ? null : file.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-navy"
                              >
                                <Eye size={13} />
                                {selected ? "Hide" : "View"}
                              </button>
                            ) : null}
                            <a
                              href={file.fileUrl}
                              download={file.fileName}
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft hover:text-navy"
                            >
                              <Download size={13} />
                              Download
                            </a>
                          </div>
                        </div>
                        {selected ? (
                          <div className="mt-3">
                            <AttachmentPreview file={file} />
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="rounded-xl bg-[#faf9f7] px-4 py-3 text-[12.5px] text-ink-soft">
              <span className="font-semibold text-navy">How it works: </span>
              Mentors apply with a short note. The mentee reviews applicants and hires one. Conversation continues in Mentorbees chat.
            </div>
          </div>
        ) : null}
      </RightSidePanel>
    </div>
  );
}
