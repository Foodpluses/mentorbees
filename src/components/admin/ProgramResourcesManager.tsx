"use client";

import {
  Download,
  Eye,
  FileText,
  Link2,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { useRef, useState, useTransition } from "react";
import {
  deleteProgramResource,
  saveProgramResource,
} from "@/app/admin/programs/resource-actions";
import { Field } from "@/components/admin/AdminForm";
import {
  RESOURCE_KINDS,
  formatFileSize,
  kindLabel,
  type ProgramResourceView,
} from "@/lib/program-resources";
import { cn } from "@/lib/utils";

type Draft = {
  id: string;
  title: string;
  kind: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: string;
  notes: string;
  sessionLabel: string;
  accessMode: string;
  visibility: string;
  published: boolean;
  sortOrder: string;
};

function emptyDraft(sortOrder: number): Draft {
  return {
    id: "",
    title: "",
    kind: "youtube",
    url: "",
    fileName: "",
    mimeType: "",
    sizeBytes: "",
    notes: "",
    sessionLabel: "",
    accessMode: "view",
    visibility: "members",
    published: true,
    sortOrder: String(sortOrder),
  };
}

function draftFrom(r: ProgramResourceView): Draft {
  return {
    id: r.id,
    title: r.title,
    kind: r.kind,
    url: r.url || "",
    fileName: r.fileName || "",
    mimeType: r.mimeType || "",
    sizeBytes: r.sizeBytes ? String(r.sizeBytes) : "",
    notes: r.notes || "",
    sessionLabel: r.sessionLabel || "",
    accessMode: r.accessMode,
    visibility: r.visibility,
    published: r.published,
    sortOrder: String(r.sortOrder),
  };
}

function KindIcon({ kind }: { kind: string }) {
  if (kind === "youtube" || kind === "vimeo" || kind === "video") return <Video size={14} />;
  if (kind === "link") return <Link2 size={14} />;
  return <FileText size={14} />;
}

export function ProgramResourcesManager({
  programId,
  resources,
}: {
  programId: string;
  resources: ProgramResourceView[];
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function upload(file: File) {
    setUploadError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/resource-upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        fileName?: string;
        mimeType?: string;
        sizeBytes?: number;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setUploadError(data.error || "Upload failed");
        return;
      }
      setDraft((prev) => {
        if (!prev) return prev;
        const ext = (data.fileName || "").split(".").pop()?.toLowerCase() || "";
        let kind = prev.kind;
        if (["mp4", "webm", "mov"].includes(ext)) kind = "video";
        else if (ext === "pdf") kind = "pdf";
        else if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) kind = "image";
        else if (["doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "csv", "odt", "rtf"].includes(ext))
          kind = "document";
        return {
          ...prev,
          kind,
          url: data.url || "",
          fileName: data.fileName || file.name,
          mimeType: data.mimeType || "",
          sizeBytes: data.sizeBytes ? String(data.sizeBytes) : "",
          title: prev.title || (data.fileName || file.name).replace(/\.[^.]+$/, ""),
        };
      });
    } catch {
      setUploadError("Upload failed — try again");
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (!draft) return;
    const form = new FormData();
    form.set("programId", programId);
    for (const [key, value] of Object.entries(draft)) {
      if (key === "published") continue;
      form.set(key, String(value));
    }
    if (draft.published) form.set("published", "on");
    startTransition(async () => {
      await saveProgramResource(form);
      setDraft(null);
    });
  }

  const fileKinds = new Set(["video", "pdf", "document", "image"]);

  return (
    <div className="mt-5 rounded-2xl border border-[#ece9e3] bg-[#faf9f7] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-[13.5px] font-semibold text-navy">
            Class recordings & resources
          </h4>
          <p className="mt-0.5 text-[12px] text-ink-soft">
            YouTube, Vimeo, uploaded videos, PDFs, documents, links, and notes shown on the feature page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(emptyDraft(resources.length + 1));
            setUploadError("");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-3.5 text-[12.5px] font-semibold text-white"
          style={{ color: "#ffffff" }}
        >
          <Plus size={13.5} />
          Add resource
        </button>
      </div>

      {resources.length === 0 && !draft ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#e4e1db] bg-white px-4 py-6 text-center text-[12.5px] text-ink-soft">
          No resources yet. Add weekly class recordings, worksheets, or notes.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {resources.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ece9e3] bg-white px-3.5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4f2ee] text-navy">
                  <KindIcon kind={r.kind} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-navy">
                    {r.sessionLabel ? `${r.sessionLabel} · ` : ""}
                    {r.title}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-muted">
                    <span>{kindLabel(r.kind)}</span>
                    <span className="inline-flex items-center gap-1">
                      {r.accessMode === "download" ? <Download size={11} /> : <Eye size={11} />}
                      {r.accessMode === "download" ? "Download" : "View"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {r.visibility === "members" ? <Lock size={11} /> : null}
                      {r.visibility === "members" ? "Members" : "Public"}
                    </span>
                    {!r.published ? <span className="text-honey-deep">Draft</span> : null}
                    {r.sizeBytes ? <span>{formatFileSize(r.sizeBytes)}</span> : null}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(draftFrom(r));
                    setUploadError("");
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-navy"
                >
                  <Pencil size={12} />
                  Edit
                </button>
                <form action={deleteProgramResource}>
                  <input type="hidden" name="id" value={r.id} />
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e4e1db] px-3 text-[12px] font-semibold text-danger hover:bg-[#fbeaea]"
                  >
                    <Trash2 size={12} />
                    Remove
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {draft ? (
        <div className="mt-4 rounded-xl border border-navy/15 bg-white p-4">
          <p className="mb-3 text-[12.5px] font-semibold text-navy">
            {draft.id ? "Edit resource" : "New resource"}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title">
              <input
                value={draft.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Week 2 — API testing walkthrough"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Type">
              <select
                value={draft.kind}
                onChange={(e) => set("kind", e.target.value)}
                className="admin-input w-full"
              >
                {RESOURCE_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Session label">
              <input
                value={draft.sessionLabel}
                onChange={(e) => set("sessionLabel", e.target.value)}
                placeholder="e.g. Week 3 · Recording"
                className="admin-input w-full"
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                value={draft.sortOrder}
                onChange={(e) => set("sortOrder", e.target.value)}
                className="admin-input w-full"
              />
            </Field>

            {draft.kind !== "note" ? (
              <div className="sm:col-span-2">
                <Field
                  label={
                    draft.kind === "youtube"
                      ? "YouTube link"
                      : draft.kind === "vimeo"
                        ? "Vimeo link"
                        : draft.kind === "link"
                          ? "Link URL"
                          : "File or link URL"
                  }
                >
                  <input
                    value={draft.url}
                    onChange={(e) => set("url", e.target.value)}
                    placeholder={
                      draft.kind === "youtube"
                        ? "https://www.youtube.com/watch?v=…"
                        : draft.kind === "vimeo"
                          ? "https://vimeo.com/…"
                          : "https://… or upload a file"
                    }
                    className="admin-input w-full"
                  />
                </Field>
              </div>
            ) : null}

            {fileKinds.has(draft.kind) || draft.kind === "link" ? (
              <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-3.5 text-[12.5px] font-semibold text-navy disabled:opacity-60"
                >
                  {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  {draft.fileName ? "Replace file" : "Upload file"}
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  className="sr-only"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.csv,.rtf,.odt,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.mp3,.m4a,.wav,.zip"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                    e.target.value = "";
                  }}
                />
                {draft.fileName ? (
                  <span className="text-[12px] text-ink-soft">
                    {draft.fileName}
                    {draft.sizeBytes ? ` · ${formatFileSize(Number(draft.sizeBytes))}` : ""}
                  </span>
                ) : (
                  <span className="text-[11.5px] text-muted">
                    Video, PDF, Word, slides, sheets, images, audio, ZIP · up to 200MB
                  </span>
                )}
                {uploadError ? (
                  <span className="text-[12px] font-medium text-danger">{uploadError}</span>
                ) : null}
              </div>
            ) : null}

            <Field label="How learners access it">
              <select
                value={draft.accessMode}
                onChange={(e) => set("accessMode", e.target.value)}
                className="admin-input w-full"
              >
                <option value="view">View / stream inside the page</option>
                <option value="download">Download file</option>
              </select>
            </Field>
            <Field label="Who can see it">
              <select
                value={draft.visibility}
                onChange={(e) => set("visibility", e.target.value)}
                className="admin-input w-full"
              >
                <option value="members">Signed-in members</option>
                <option value="public">Everyone</option>
              </select>
            </Field>

            <Field label="Notes for learners" className="sm:col-span-2">
              <textarea
                value={draft.notes}
                onChange={(e) => set("notes", e.target.value)}
                rows={3}
                placeholder="Instructions, what to focus on, or the note content itself."
                className="admin-input w-full !h-auto py-3"
              />
            </Field>

            <label className="inline-flex items-center gap-2 text-[13px] font-medium text-navy sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => set("published", e.target.checked)}
                className="h-4 w-4 rounded border-line accent-navy"
              />
              Published (visible on the feature page)
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="inline-flex h-9 items-center rounded-full border border-[#e4e1db] px-4 text-[12.5px] font-semibold text-ink-soft"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={pending || uploading || !draft.title.trim()}
              onClick={submit}
              className={cn(
                "inline-flex h-9 items-center rounded-full bg-navy px-4 text-[12.5px] font-semibold text-white disabled:opacity-50",
              )}
              style={{ color: "#ffffff" }}
            >
              {pending ? "Saving…" : "Save resource"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
