import Link from "next/link";
import { ArrowLeft, Image as ImageIcon, RotateCcw, Save } from "lucide-react";
import { Suspense } from "react";
import { AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import {
  defaultLandingHeroConfig,
  getLandingHeroConfig,
} from "@/lib/landing/hero-settings";
import {
  resetLandingHeroSettings,
  saveLandingHeroSettings,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminLandingHeroPage() {
  await requireAdmin();
  const config = await getLandingHeroConfig();
  const defaults = defaultLandingHeroConfig();
  const slides = Array.from({ length: 5 }, (_, i) => {
    return (
      config.slides[i] ||
      defaults.slides[i] || {
        imageUrl: "",
        badge: "",
        title: "",
        caption: "",
      }
    );
  });

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["saved", "reset"]} />
      </Suspense>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminSectionHeader
          title="Landing hero & slides"
          description="Control the hero copy and the 5 rotating education photographs shown on the homepage."
        />
        <div className="flex items-center gap-2">
          <Link
            href="/admin/settings"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 text-[12.5px] font-medium text-ink-soft hover:text-navy"
          >
            <ArrowLeft size={13.5} />
            App settings
          </Link>
          <form action={resetLandingHeroSettings}>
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

      <form action={saveLandingHeroSettings} className="space-y-6">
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

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <ImageIcon size={15} className="text-honey-deep" />
            <h2 className="text-[14px] font-semibold text-navy">
              Rotating education slides (5)
            </h2>
          </div>

          <div className="grid gap-4">
            {slides.map((slide, idx) => (
              <div key={idx} className="mb-tray p-1.5">
                <div className="mb-card grid gap-4 p-4 sm:grid-cols-[180px_1fr] sm:p-5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-[#0d1422]">
                    {slide.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slide.imageUrl}
                        alt={slide.title || `Slide ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                    <span className="absolute left-2 top-2 rounded-full bg-[#0a1324]/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Slide 0{idx + 1}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Image URL" className="sm:col-span-2">
                      <input
                        name={`slide_${idx}_imageUrl`}
                        defaultValue={slide.imageUrl}
                        placeholder="https://images.unsplash.com/... or /brand/photos/..."
                        className="admin-input w-full"
                      />
                    </Field>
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
        </section>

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
