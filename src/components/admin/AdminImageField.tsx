"use client";

import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/utils";

type Aspect = "video" | "square" | "wide" | "portrait";

const aspectClass: Record<Aspect, string> = {
  video: "aspect-video",
  square: "aspect-square",
  wide: "aspect-[16/9]",
  portrait: "aspect-[4/5]",
};

export function AdminImageField({
  name,
  label,
  defaultValue = "",
  aspect = "video",
  hint,
  className,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  aspect?: Aspect;
  hint?: string;
  className?: string;
}) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function upload(file: File) {
    setError("");
    startTransition(async () => {
      try {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body,
        });
        const data = (await res.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          setError(data.error || "Upload failed");
          return;
        }
        setValue(data.url);
      } catch {
        setError("Upload failed — try again");
      }
    });
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="label-field !mb-0">
          {label}
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setError("");
              if (fileRef.current) fileRef.current.value = "";
            }}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-soft transition hover:text-danger"
          >
            <Trash2 size={12} />
            Clear
          </button>
        ) : null}
      </div>

      <input type="hidden" name={name} value={value} />

      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-[#e4e1db] bg-[#f4f2ee]",
          aspectClass[aspect],
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted">
            <ImagePlus size={22} className="opacity-60" />
            <p className="text-[12px] font-medium">No image yet</p>
          </div>
        )}
        {pending ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0d1422]/45">
            <Loader2 size={22} className="animate-spin text-white" />
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-3.5 text-[12.5px] font-semibold text-white transition hover:bg-[#1c2638] disabled:opacity-60"
          style={{ color: "#ffffff" }}
        >
          <Upload size={13} />
          {value ? "Replace image" : "Upload image"}
        </button>
        <input
          ref={fileRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
          }}
        />
        <p className="text-[11.5px] text-muted">
          {hint || "JPG, PNG, WebP or GIF · up to 5MB"}
        </p>
      </div>

      {error ? (
        <p className="text-[12px] font-medium text-danger">{error}</p>
      ) : null}

      {value ? (
        <p className="truncate font-mono text-[11px] text-muted" title={value}>
          {value}
        </p>
      ) : null}
    </div>
  );
}
