"use client";

import {
  ExternalLink,
  FileText,
  FolderGit2,
  Link2,
  Paperclip,
  Plus,
  Presentation,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  addBookingMaterial,
  deleteBookingMaterial,
} from "@/app/interactions/actions";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";

export type SharedMaterialItem = {
  id: string;
  title: string;
  url: string | null;
  notes: string | null;
  kind: string;
  uploaderName: string;
  mine: boolean;
  createdAt: string;
};

function kindIcon(kind: string) {
  switch (kind) {
    case "repo":
      return FolderGit2;
    case "slides":
      return Presentation;
    case "doc":
    case "notes":
      return FileText;
    default:
      return Link2;
  }
}

export function BookingMaterialsPanel({
  bookingId,
  materials,
}: {
  bookingId: string;
  materials: SharedMaterialItem[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    fd.set("bookingId", bookingId);
    try {
      const res = await addBookingMaterial(fd);
      if (!res.ok) {
        setError(res.error);
      } else {
        formEl.reset();
        setOpen(false);
        toast.success("Material shared");
        router.refresh();
      }
    } catch {
      setError("Could not share material. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete(id: string) {
    const fd = new FormData();
    fd.set("id", id);
    const res = await deleteBookingMaterial(fd);
    if (res.ok) {
      toast.success("Material removed");
      router.refresh();
    }
  }

  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-navy">
          <Paperclip size={13.5} className="text-honey-deep" />
          Shared materials &amp; links ({materials.length})
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setError(null);
          }}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-2.5 text-[11.5px] font-semibold text-navy transition hover:border-navy/30 hover:bg-white"
        >
          <Plus size={12} />
          {open ? "Close" : "Share link / notes"}
        </button>
      </div>

      {materials.length > 0 ? (
        <ul className="mt-2.5 space-y-2">
          {materials.map((item) => {
            const Icon = kindIcon(item.kind);
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-navy shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                    <Icon size={13.5} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-navy hover:underline"
                        >
                          {item.title}
                          <ExternalLink size={11.5} className="text-muted" />
                        </a>
                      ) : (
                        <p className="text-[13px] font-semibold text-navy">
                          {item.title}
                        </p>
                      )}
                      <span className="text-[11px] text-muted">
                        by {item.uploaderName}
                      </span>
                    </div>
                    {item.notes ? (
                      <p className="mt-0.5 whitespace-pre-wrap text-[12px] text-ink-soft">
                        {item.notes}
                      </p>
                    ) : null}
                  </div>
                </div>
                {item.mine ? (
                  <button
                    type="button"
                    onClick={() => void onDelete(item.id)}
                    title="Remove material"
                    className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={13} />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : !open ? (
        <p className="mt-1.5 text-[12px] text-muted">
          No materials attached yet. Share GitHub repos, Google Docs, slides, or
          session notes here.
        </p>
      ) : null}

      {open ? (
        <form
          onSubmit={onAdd}
          className="mt-3 space-y-2.5 rounded-xl border border-line bg-[#faf9f7] p-3.5"
        >
          <div className="grid gap-2.5 sm:grid-cols-[1fr_140px]">
            <input
              name="title"
              required
              placeholder="Title (e.g. System design deck, GitHub repo, CV draft)"
              className="admin-input w-full"
            />
            <select name="kind" defaultValue="link" className="admin-input w-full">
              <option value="link">Resource link</option>
              <option value="doc">Document</option>
              <option value="slides">Slides</option>
              <option value="repo">Code repo</option>
              <option value="notes">Session notes</option>
            </select>
          </div>
          <input
            name="url"
            type="url"
            placeholder="https://github.com/… or https://docs.google.com/… (optional)"
            className="admin-input w-full"
          />
          <textarea
            name="notes"
            rows={2}
            placeholder="Brief context or prep instructions (optional)…"
            className="admin-input w-full"
          />
          {error ? <p className="text-[12px] text-danger">{error}</p> : null}
          <div className="flex justify-end">
            <Button
              type="submit"
              loading={pending}
              loadingText="Sharing…"
              className="!h-9 !px-4 text-[12.5px]"
            >
              Share with session
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
