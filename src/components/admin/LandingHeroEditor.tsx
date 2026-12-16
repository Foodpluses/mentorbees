"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw, Save } from "lucide-react";
import { useState } from "react";
import { AdminImageField } from "@/components/admin/AdminImageField";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { Field } from "@/components/admin/AdminForm";
import type { LandingHeroConfig } from "@/lib/landing/hero-settings";

const TABS = [
  { id: "copy", label: "Hero copy" },
  { id: "slides", label: "Slides & images" },
] as const;

export function LandingHeroEditor({
  config,
  slides,
  saveAction,
  resetAction,
}: {
  config: LandingHeroConfig;
  slides: LandingHeroConfig["slides"];
  saveAction: (formData: FormData) => Promise<void>;
  resetAction: () => Promise<void>;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("copy");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminTabs
          tabs={[...TABS]}
          active={tab}
          onChange={(id) => setTab(id as (typeof TABS)[number]["id"])}
        />
        <div className="flex items-center gap-2">
          <Link
            href="/admin/settings"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 text-[12.5px] font-medium text-ink-soft hover:text-navy"
          >
            <ArrowLeft size={13.5} />
            App settings
          </Link>
          <form action={resetAction}>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 text-[12.5px] font-medium text-ink-soft hover:border-navy/30 hover:text-navy"
            >
              <RotateCcw size={13.5} />
              Reset defaults
            </button>
          </form>
        </div>
      </div>

      <form action={saveAction} className="space-y-5">
        <div className={tab === "copy" ? "block" : "hidden"}>
          <section className="mb-tray p-1.5">
            <div className="mb-card p-5 sm:p-6">
              <h2 className="text-[14px] font-semibold text-navy">
                Hero copy & timing
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Eyebrow pill">
                  <input
                    name="eyebrow"
                    defaultValue={config.eyebrow}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Slide rotation interval (seconds)">
                  <input
                    name="intervalSeconds"
                    type="number"
                    min={3}
                    max={20}
                    defaultValue={config.intervalSeconds}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Headline line 1">
                  <input
                    name="headlineLine1"
                    defaultValue={config.headlineLine1}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Headline highlight (honey)">
                  <input
                    name="headlineHighlight"
                    defaultValue={config.headlineHighlight}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Subtitle" className="sm:col-span-2">
                  <textarea
                    name="subtitle"
                    rows={2}
                    defaultValue={config.subtitle}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Bottom strip note" className="sm:col-span-2">
                  <input
                    name="bottomNote"
                    defaultValue={config.bottomNote}
                    className="admin-input w-full"
                  />
                </Field>
              </div>
            </div>
          </section>
        </div>

        <div className={tab === "slides" ? "block" : "hidden"}>
          <div className="grid gap-4">
            {slides.map((slide, idx) => (
              <div key={idx} className="mb-tray p-1.5">
                <div className="mb-card grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:p-5">
                  <AdminImageField
                    name={`slide_${idx}_imageUrl`}
                    label={`Slide ${idx + 1} image`}
                    defaultValue={slide.imageUrl}
                    aspect="video"
                  />
                  <div className="grid gap-3 content-start sm:grid-cols-2">
                    <Field label="Badge">
                      <input
                        name={`slide_${idx}_badge`}
                        defaultValue={slide.badge}
                        placeholder="e.g. 1-on-1 Mentoring"
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Title">
                      <input
                        name={`slide_${idx}_title`}
                        defaultValue={slide.title}
                        placeholder="Short editorial heading"
                        className="admin-input w-full"
                      />
                    </Field>
                    <Field label="Caption" className="sm:col-span-2">
                      <input
                        name={`slide_${idx}_caption`}
                        defaultValue={slide.caption}
                        placeholder="One-line description shown on the frame"
                        className="admin-input w-full"
                      />
                    </Field>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-navy px-5 text-[13px] font-semibold text-white transition hover:bg-navy-deep"
            style={{ color: "#ffffff" }}
          >
            <Save size={14} />
            Save hero settings
          </button>
        </div>
      </form>
    </div>
  );
}
