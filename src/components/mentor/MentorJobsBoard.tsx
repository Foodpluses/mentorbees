"use client";

import {
  Clock3,
  Download,
  Eye,
  FileText,
  Paperclip,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { expressJobInterest } from "@/app/interactions/actions";
import { RightSidePanel } from "@/components/ui/RightSidePanel";
import { rethrowRedirect } from "@/lib/action-result";
import { isInlineViewable } from "@/lib/uploads-client";
import { cn } from "@/lib/utils";

export type MentorJobCard = {
  id: string;
  title: string;
  description: string;
  duration: string | null;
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
  interestStatus: string | null;
  isOwn: boolean;
};

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function AttachmentPreview({
  file,
}: {
  file: MentorJobCard["attachments"][number];
}) {
  const viewable = isInlineViewable(file.mimeType, file.fileName);

  if (!viewable) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[#e4e1db] bg-[#faf9f7] p-5">
        <FileText size={22} className="text-navy" />
        <div>
          <p className="text-[13px] font-semibold text-navy">{file.fileName}</p>
          <p className="mt-1 text-[12px] text-ink-soft">
            This file type can’t be previewed in the browser. Download it to open
            locally.
          </p>
        </div>
        <a
          href={file.fileUrl}
          download={file.fileName}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-[12.5px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          <Download size={14} />
          Download
        </a>
      </div>
    );
  }

  if (file.mimeType.startsWith("image/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={file.fileUrl}
        alt={file.fileName}
        className="max-h-[420px] w-full rounded-xl border border-[#ece9e3] object-contain bg-[#f4f2ee]"
      />
    );
  }

  if (file.mimeType === "application/pdf" || file.fileName.endsWith(".pdf")) {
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

export function MentorJobsBoard({ posts }: { posts: MentorJobCard[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [localInterest, setLocalInterest] = useState<Record<string, string>>(
    {},
  );

  const active = useMemo(
    () => posts.find((p) => p.id === activeId) || null,
    [posts, activeId],
  );

  const previewFile = useMemo(() => {
    if (!active || !previewId) return null;
    return active.attachments.find((a) => a.id === previewId) || null;
  }, [active, previewId]);

  function openPost(id: string) {
    setActiveId(id);
    setPreviewId(null);
    setMessage("");
  }

  function closePanel() {
    setActiveId(null);
    setPreviewId(null);
    setMessage("");
  }

  function submitInterest() {
    if (!active || active.isOwn) return;
    const form = new FormData();
    form.set("jobPostId", active.id);
    form.set("message", message);
    startTransition(async () => {
      try {
        await expressJobInterest(form);
        setLocalInterest((prev) => ({ ...prev, [active.id]: "PENDING" }));
      } catch (err) {
        rethrowRedirect(err);
      }
    });
  }

  if (posts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-white px-4 py-10 text-center text-sm text-ink-soft">
        No open help requests right now.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {posts.map((post) => {
          const interest =
            localInterest[post.id] || post.interestStatus || null;
          return (
            <li key={post.id}>
              <button
                type="button"
                onClick={() => openPost(post.id)}
                className="w-full rounded-xl border border-line bg-white px-4 py-4 text-left transition hover:border-navy/25 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-medium text-navy">{post.title}</p>
                  {post.attachments.length > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f2ee] px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                      <Paperclip size={11} />
                      {post.attachments.length}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-[13px] text-ink-soft">
                  {post.postedBy.firstName} {post.postedBy.lastName}
                  {post.duration ? ` · ${post.duration}` : ""}
                  {post.technologies.length
                    ? ` · ${post.technologies
                        .slice(0, 2)
                        .map((t) => t.name)
                        .join(", ")}`
                    : post.skills.length
                      ? ` · ${post.skills.map((s) => s.name).join(", ")}`
                      : ""}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-ink-soft">
                  {post.description}
                </p>
                {interest ? (
                  <p className="mt-3 text-[12px] font-semibold text-honey-deep">
                    Interest {interest.toLowerCase()}
                  </p>
                ) : (
                  <p className="mt-3 text-[12px] font-semibold text-navy">
                    Open details →
                  </p>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <RightSidePanel
        open={Boolean(active)}
        onClose={closePanel}
        title={active?.title || "Help request"}
        subline={
          active
            ? `${active.postedBy.firstName} ${active.postedBy.lastName} · ${new Date(active.createdAt).toLocaleDateString("en-GB")}`
            : undefined
        }
        widthClass="max-w-2xl"
        footer={
          active && !active.isOwn ? (
            localInterest[active.id] || active.interestStatus ? (
              <p className="text-[13px] font-semibold text-honey-deep">
                Interest{" "}
                {(
                  localInterest[active.id] ||
                  active.interestStatus ||
                  ""
                ).toLowerCase()}
              </p>
            ) : (
              <div className="space-y-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input-field"
                  placeholder="Optional note (no phone/email)"
                />
                <button
                  type="button"
                  disabled={pending}
                  onClick={submitInterest}
                  className="inline-flex h-10 items-center rounded-full bg-navy px-5 text-[13px] font-semibold text-white disabled:opacity-60"
                  style={{ color: "#ffffff" }}
                >
                  {pending ? "Sending…" : "I’m interested"}
                </button>
              </div>
            )
          ) : null
        }
      >
        {active ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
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

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-soft">
                {active.description}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                Attachments ({active.attachments.length})
              </p>
              {active.attachments.length === 0 ? (
                <p className="mt-2 text-[13px] text-ink-soft">No files attached.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {active.attachments.map((file) => {
                    const selected = previewId === file.id;
                    const viewable = isInlineViewable(
                      file.mimeType,
                      file.fileName,
                    );
                    return (
                      <li
                        key={file.id}
                        className={cn(
                          "rounded-xl border px-3 py-3",
                          selected
                            ? "border-navy bg-[#f7f8fa]"
                            : "border-[#ece9e3] bg-white",
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-navy">
                              {file.fileName}
                            </p>
                            <p className="text-[11.5px] text-muted">
                              {formatBytes(file.sizeBytes)}
                              {!viewable ? " · download to open" : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {viewable ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewId(selected ? null : file.id)
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-navy"
                              >
                                <Eye size={13} />
                                {selected ? "Hide" : "View"}
                              </button>
                            ) : null}
                            <a
                              href={file.fileUrl}
                              download={file.fileName}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft hover:text-navy"
                            >
                              <Download size={13} />
                              Download
                            </a>
                          </div>
                        </div>
                        {selected && previewFile ? (
                          <div className="mt-3">
                            <AttachmentPreview file={previewFile} />
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </RightSidePanel>
    </>
  );
}
