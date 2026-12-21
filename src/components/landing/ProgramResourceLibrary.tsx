"use client";

import Link from "next/link";
import {
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Lock,
  NotebookPen,
  Play,
} from "lucide-react";
import { useState } from "react";
import {
  formatFileSize,
  googleEmbed,
  kindLabel,
  videoEmbedFor,
  type ProgramResourceView,
} from "@/lib/program-resources";
import { cn } from "@/lib/utils";

function iconFor(kind: string) {
  if (kind === "youtube" || kind === "vimeo" || kind === "video") return Film;
  if (kind === "image") return ImageIcon;
  if (kind === "link") return Link2;
  if (kind === "note") return NotebookPen;
  return FileText;
}

function ResourceBody({ resource }: { resource: ProgramResourceView }) {
  const url = resource.url;
  const embed = videoEmbedFor(resource.kind, url);
  const canStream = resource.accessMode !== "download";

  if (resource.kind === "note") {
    return resource.notes ? (
      <div className="whitespace-pre-wrap rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4 text-[13.5px] leading-relaxed text-ink-soft">
        {resource.notes}
      </div>
    ) : null;
  }

  if (!url) {
    return <p className="text-[13px] text-ink-soft">No file or link attached yet.</p>;
  }

  if (!canStream) {
    return (
      <a
        href={url}
        download={resource.fileName || true}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-5 text-[13px] font-semibold text-white"
        style={{ color: "#ffffff" }}
      >
        <Download size={14} />
        Download {resource.fileName || "file"}
      </a>
    );
  }

  if (embed) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#ece9e3] bg-black">
        <div className="relative aspect-video">
          <iframe
            src={embed}
            title={resource.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  if (resource.kind === "video" || resource.mimeType?.startsWith("video/")) {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        className="w-full rounded-xl border border-[#ece9e3] bg-black"
      />
    );
  }

  if (resource.mimeType?.startsWith("audio/")) {
    return <audio src={url} controls className="w-full" />;
  }

  if (resource.kind === "image" || resource.mimeType?.startsWith("image/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={resource.title}
        className="max-h-[560px] w-full rounded-xl border border-[#ece9e3] bg-[#f4f2ee] object-contain"
      />
    );
  }

  const isPdf = resource.kind === "pdf" || resource.mimeType === "application/pdf" || url.toLowerCase().endsWith(".pdf");
  if (isPdf) {
    return (
      <iframe
        src={url}
        title={resource.title}
        className="h-[min(70vh,640px)] w-full rounded-xl border border-[#ece9e3] bg-white"
      />
    );
  }

  const g = googleEmbed(url);
  if (g) {
    return (
      <iframe
        src={g}
        title={resource.title}
        className="h-[min(70vh,640px)] w-full rounded-xl border border-[#ece9e3] bg-white"
      />
    );
  }

  if (resource.mimeType === "text/plain" || url.toLowerCase().endsWith(".txt")) {
    return (
      <iframe
        src={url}
        title={resource.title}
        className="h-64 w-full rounded-xl border border-[#ece9e3] bg-white"
      />
    );
  }

  const isUpload = url.startsWith("/uploads/");
  const office =
    /\.(docx?|pptx?|xlsx?)$/i.test(url) ||
    /\.(docx?|pptx?|xlsx?)$/i.test(resource.fileName || "");

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#e4e1db] bg-[#faf9f7] p-4">
      <p className="mr-auto text-[13px] text-ink-soft">
        {office || isUpload
          ? "This file opens best after download."
          : "Open this resource in a new tab."}
      </p>
      {isUpload || office ? (
        <a
          href={url}
          download={resource.fileName || true}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-[12.5px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          <Download size={13} />
          Download
        </a>
      ) : null}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-4 text-[12.5px] font-semibold text-navy"
      >
        Open
        <ExternalLink size={13} />
      </a>
    </div>
  );
}

export function ProgramResourceLibrary({
  resources,
  signedIn,
  loginHref,
}: {
  resources: ProgramResourceView[];
  signedIn: boolean;
  loginHref: string;
}) {
  const [openId, setOpenId] = useState<string | null>(resources[0]?.id ?? null);
  if (resources.length === 0) return null;

  const videos = resources.filter((r) =>
    ["youtube", "vimeo", "video"].includes(r.kind),
  ).length;

  return (
    <section id="resources" className="mb-tray scroll-mt-24 p-1.5">
      <div className="mb-card p-5 sm:p-7">
        <div className="flex flex-col gap-2 border-b border-[#ece9e3] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey-deep">
              <Play size={12} />
              Class recordings & resources
            </p>
            <h2 className="mt-2 font-display text-[1.8rem] leading-tight tracking-[-0.02em] text-navy">
              Watch, read, and download
            </h2>
          </div>
          <p className="text-[12.5px] text-muted">
            {resources.length} item{resources.length === 1 ? "" : "s"}
            {videos ? ` · ${videos} video${videos === 1 ? "" : "s"}` : ""}
          </p>
        </div>

        <ul className="mt-5 space-y-2.5">
          {resources.map((resource, index) => {
            const Icon = iconFor(resource.kind);
            const locked = resource.visibility === "members" && !signedIn;
            const open = openId === resource.id;
            return (
              <li
                key={resource.id}
                className={cn(
                  "overflow-hidden rounded-2xl border transition",
                  open ? "border-navy/25 bg-white shadow-[0_10px_30px_-18px_rgba(20,28,44,0.35)]" : "border-[#ece9e3] bg-[#faf9f7]",
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : resource.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
                  aria-expanded={open}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-navy ring-1 ring-[#ece9e3]">
                    {locked ? <Lock size={15} /> : <Icon size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted tabular-nums">
                        {resource.sessionLabel || `Item ${String(index + 1).padStart(2, "0")}`}
                      </span>
                      <span className="rounded-full bg-[#f2f0ec] px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                        {kindLabel(resource.kind)}
                      </span>
                      {resource.accessMode === "download" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f2f0ec] px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
                          <Download size={10} />
                          Download
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-[14.5px] font-semibold text-navy">
                      {resource.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12px] font-semibold text-navy">
                    {open ? "Hide" : locked ? "Unlock" : "Open"}
                  </span>
                </button>

                {open ? (
                  <div className="space-y-3 border-t border-[#ece9e3] px-4 py-4 sm:px-5">
                    {locked ? (
                      <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-[#e4e1db] bg-[#faf9f7] p-5 sm:flex-row sm:items-center">
                        <Lock size={18} className="text-navy" />
                        <p className="flex-1 text-[13.5px] text-ink-soft">
                          Sign in to watch this recording and open the resource.
                        </p>
                        <Link
                          href={loginHref}
                          className="inline-flex h-9 items-center rounded-full bg-navy px-4 text-[12.5px] font-semibold text-white"
                          style={{ color: "#ffffff" }}
                        >
                          Sign in
                        </Link>
                      </div>
                    ) : (
                      <>
                        {resource.notes && resource.kind !== "note" ? (
                          <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-ink-soft">
                            {resource.notes}
                          </p>
                        ) : null}
                        <ResourceBody resource={resource} />
                        {resource.url &&
                        resource.accessMode !== "download" &&
                        resource.kind !== "note" &&
                        resource.kind !== "link" ? (
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={resource.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft hover:text-navy"
                            >
                              Open in new tab
                              <ExternalLink size={12} />
                            </a>
                            {resource.url.startsWith("/uploads/") ? (
                              <a
                                href={resource.url}
                                download={resource.fileName || true}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-ink-soft hover:text-navy"
                              >
                                <Download size={12} />
                                Download
                                {resource.sizeBytes ? ` · ${formatFileSize(resource.sizeBytes)}` : ""}
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
