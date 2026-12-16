"use client";

import { useState } from "react";
import { AdminImageField } from "@/components/admin/AdminImageField";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { Field } from "@/components/admin/AdminForm";
import { SubmitButton } from "@/components/ui/SubmitButton";

export type ProgramFormValues = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  duration: string | null;
  eyebrow: string | null;
  coverImage: string | null;
  heroImage: string | null;
  audience: string | null;
  highlights: string[];
  outcomes: string[];
  ctaLabel: string | null;
  isFeatured: boolean;
  sortOrder: number;
};

const TABS = [
  { id: "basics", label: "Basics" },
  { id: "images", label: "Images" },
  { id: "content", label: "Detail content" },
  { id: "showcase", label: "Showcase" },
] as const;

export function ProgramForm({
  action,
  program,
  sortDefault,
}: {
  action: (formData: FormData) => Promise<void>;
  program?: ProgramFormValues;
  sortDefault: number;
}) {
  const isEdit = Boolean(program);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("basics");

  return (
    <form action={action} className="space-y-4">
      {program ? <input type="hidden" name="id" value={program.id} /> : null}

      <AdminTabs
        tabs={[...TABS]}
        active={tab}
        onChange={(id) => setTab(id as (typeof TABS)[number]["id"])}
      />

      <div className={tab === "basics" ? "grid gap-3.5 sm:grid-cols-2" : "hidden"}>
        <Field label="Title *">
          <input
            name="title"
            defaultValue={program?.title || ""}
            placeholder="e.g. Mock Panel Interview"
            className="admin-input w-full"
          />
        </Field>
        <Field label="Slug">
          <input
            name="slug"
            defaultValue={program?.slug || ""}
            placeholder="auto-from-title"
            className="admin-input w-full"
          />
        </Field>
        <Field label="Eyebrow">
          <input
            name="eyebrow"
            defaultValue={program?.eyebrow || ""}
            placeholder="e.g. Weekly practice"
            className="admin-input w-full"
          />
        </Field>
        <Field label="Duration">
          <input
            name="duration"
            defaultValue={program?.duration || ""}
            placeholder="e.g. 60 mins"
            className="admin-input w-full"
          />
        </Field>
        <Field label="CTA button label">
          <input
            name="ctaLabel"
            defaultValue={program?.ctaLabel || ""}
            placeholder="e.g. Book interview practice"
            className="admin-input w-full"
          />
        </Field>
        <Field label="Sort order">
          <input
            name="sortOrder"
            type="number"
            defaultValue={sortDefault}
            className="admin-input w-full"
          />
        </Field>
        <Field label="Short summary *" className="sm:col-span-2">
          <input
            name="summary"
            defaultValue={program?.summary || ""}
            placeholder="One-line summary on landing cards"
            className="admin-input w-full"
          />
        </Field>
      </div>

      <div className={tab === "images" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
        <AdminImageField
          name="coverImage"
          label="Cover image"
          defaultValue={program?.coverImage || ""}
          aspect="video"
          hint="Landing cards & /features grid"
        />
        <AdminImageField
          name="heroImage"
          label="Detail hero image"
          defaultValue={program?.heroImage || ""}
          aspect="wide"
          hint="Feature detail page — falls back to cover if empty"
        />
      </div>

      <div className={tab === "content" ? "grid gap-3.5" : "hidden"}>
        <Field label="Who it's for">
          <textarea
            name="audience"
            rows={2}
            defaultValue={program?.audience || ""}
            placeholder="Audience description for the detail page"
            className="admin-input w-full !h-auto py-3"
          />
        </Field>
        <Field label="Highlights (one per line — numbered on detail page)">
          <textarea
            name="highlights"
            rows={3}
            defaultValue={(program?.highlights || []).join("\n")}
            placeholder={"Live panel questioning\nStrategic answer frameworks"}
            className="admin-input w-full !h-auto py-3"
          />
        </Field>
        <Field label="Outcomes (one per line — checklist on detail page)">
          <textarea
            name="outcomes"
            rows={3}
            defaultValue={(program?.outcomes || []).join("\n")}
            placeholder={"Reusable answer bank\nClear gaps to close"}
            className="admin-input w-full !h-auto py-3"
          />
        </Field>
        <Field label="Full details (blank lines = paragraphs; ## Heading for sections)">
          <textarea
            name="body"
            rows={8}
            defaultValue={program?.body || ""}
            placeholder={"## Why this track exists\n…\n\n## How sessions run\n…"}
            className="admin-input w-full !h-auto py-3 leading-relaxed"
          />
        </Field>
      </div>

      <div className={tab === "showcase" ? "space-y-3" : "hidden"}>
        <label className="inline-flex items-center gap-2 rounded-xl border border-[#ece9e3] bg-[#faf9f7] px-4 py-3 text-[13px] font-medium text-navy">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={program?.isFeatured}
            className="h-4 w-4 rounded border-line accent-navy"
          />
          Feature in “Featured Sessions” showcase on the homepage
        </label>
        <p className="text-[12.5px] text-ink-soft">
          Featured programs appear in the landing showcase with their cover image
          and summary.
        </p>
      </div>

      {/* Keep inactive-tab required fields mounted for submit — already always mounted above with hidden */}
      <div className="flex justify-end border-t border-[#ece9e3] pt-4">
        <SubmitButton loadingText={isEdit ? "Saving…" : "Creating…"}>
          {isEdit ? "Save program" : "Create program"}
        </SubmitButton>
      </div>
    </form>
  );
}
