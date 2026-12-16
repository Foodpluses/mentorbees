import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  RotateCcw,
  Save,
} from "lucide-react";
import { Suspense } from "react";
import { AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import {
  defaultHowItWorksConfig,
  getHowItWorksConfig,
} from "@/lib/landing/how-it-works-settings";
import {
  resetHowItWorksSettings,
  saveHowItWorksSettings,
} from "./actions";

export const dynamic = "force-dynamic";

function SectionCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-tray scroll-mt-24 p-1.5">
      <div className="mb-card p-5 sm:p-6">
        <div className="border-b border-[#ece9e3] pb-4">
          <h2 className="text-[14.5px] font-semibold text-navy">{title}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
            {description}
          </p>
        </div>
        <div className="mt-5 space-y-4">{children}</div>
      </div>
    </section>
  );
}

function ImageField({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-2">
      <Field label={label}>
        <input
          name={name}
          defaultValue={value}
          placeholder="/brand/photos/… or https://…"
          className="admin-input w-full font-mono text-[12.5px]"
        />
      </Field>
      {value ? (
        <div className="relative h-28 overflow-hidden rounded-xl border border-[#ece9e3] bg-[#f4f2ee]">
          <Image
            src={value}
            alt=""
            fill
            className="object-cover"
            sizes="320px"
            unoptimized={value.startsWith("http")}
          />
        </div>
      ) : null}
    </div>
  );
}

const NAV = [
  { id: "hero", label: "Hero" },
  { id: "paths", label: "Paths" },
  { id: "journey", label: "Journey" },
  { id: "pillars", label: "Pillars" },
  { id: "story", label: "Story" },
  { id: "faq", label: "FAQ" },
  { id: "cta", label: "CTA" },
];

export default async function AdminHowItWorksPage() {
  await requireAdmin();
  const config = await getHowItWorksConfig();
  const defaults = defaultHowItWorksConfig();
  const faqs = Array.from({ length: 8 }, (_, i) => config.faqs[i] || { q: "", a: "" });
  const storyBullets = Array.from(
    { length: 3 },
    (_, i) => config.storyBullets[i] || "",
  );

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["saved", "reset"]} />
      </Suspense>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <AdminSectionHeader
          title="How it works page"
          description="Edit every section, step, image, and FAQ on /how-it-works — live after save."
        />
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/how-it-works"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 text-[12.5px] font-medium text-ink-soft hover:text-navy"
          >
            Preview
            <ArrowUpRight size={13} />
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white px-3.5 text-[12.5px] font-medium text-ink-soft hover:text-navy"
          >
            <ArrowLeft size={13.5} />
            App settings
          </Link>
          <form action={resetHowItWorksSettings}>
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

      <nav className="sticky top-2 z-20 overflow-x-auto rounded-full border border-[#e4e1db] bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur">
        <div className="flex min-w-max items-center gap-1">
          <span className="inline-flex items-center gap-1 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            <Compass size={11} />
            Jump
          </span>
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full px-3 py-1.5 text-[12px] font-semibold text-ink-soft transition hover:bg-[#f4f2ee] hover:text-navy"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <form action={saveHowItWorksSettings} className="space-y-5">
        <SectionCard
          id="hero"
          title="1 · Hero"
          description="Full-bleed background, headline, side card image, and primary CTAs."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <input
                name="heroEyebrow"
                defaultValue={config.heroEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <div className="hidden sm:block" />
            <Field label="Title line 1">
              <input
                name="heroTitleLine1"
                defaultValue={config.heroTitleLine1}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Title line 2">
              <input
                name="heroTitleLine2"
                defaultValue={config.heroTitleLine2}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Subtitle" className="sm:col-span-2">
              <textarea
                name="heroSubtitle"
                rows={3}
                defaultValue={config.heroSubtitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Primary CTA (mentee)">
              <input
                name="heroCtaMentee"
                defaultValue={config.heroCtaMentee}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Secondary CTA (mentor)">
              <input
                name="heroCtaMentor"
                defaultValue={config.heroCtaMentor}
                className="admin-input w-full"
              />
            </Field>
            <ImageField
              name="heroImage"
              label="Hero background image"
              value={config.heroImage}
            />
            <ImageField
              name="heroSideImage"
              label="Side card image"
              value={config.heroSideImage}
            />
            <Field label="Side card eyebrow">
              <input
                name="heroSideEyebrow"
                defaultValue={config.heroSideEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Side card title">
              <input
                name="heroSideTitle"
                defaultValue={config.heroSideTitle}
                className="admin-input w-full"
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          id="paths"
          title="2 · Dual path (mentee / mentor)"
          description="Tab labels, panel copy, images, and the 4 steps for each path."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Section eyebrow">
              <input
                name="pathsEyebrow"
                defaultValue={config.pathsEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Section title">
              <input
                name="pathsTitle"
                defaultValue={config.pathsTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Section subtitle" className="sm:col-span-2">
              <textarea
                name="pathsSubtitle"
                rows={2}
                defaultValue={config.pathsSubtitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Mentee tab label">
              <input
                name="menteeTabLabel"
                defaultValue={config.menteeTabLabel}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Mentor tab label">
              <input
                name="mentorTabLabel"
                defaultValue={config.mentorTabLabel}
                className="admin-input w-full"
              />
            </Field>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4">
              <h3 className="text-[13px] font-semibold text-navy">Mentee panel</h3>
              <div className="mt-3 grid gap-3">
                <Field label="Eyebrow">
                  <input
                    name="menteePanelEyebrow"
                    defaultValue={config.menteePanelEyebrow}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Title">
                  <input
                    name="menteePanelTitle"
                    defaultValue={config.menteePanelTitle}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="CTA label">
                  <input
                    name="menteePanelCta"
                    defaultValue={config.menteePanelCta}
                    className="admin-input w-full"
                  />
                </Field>
                <ImageField
                  name="menteePanelImage"
                  label="Panel image"
                  value={config.menteePanelImage}
                />
              </div>
            </div>
            <div className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4">
              <h3 className="text-[13px] font-semibold text-navy">Mentor panel</h3>
              <div className="mt-3 grid gap-3">
                <Field label="Eyebrow">
                  <input
                    name="mentorPanelEyebrow"
                    defaultValue={config.mentorPanelEyebrow}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="Title">
                  <input
                    name="mentorPanelTitle"
                    defaultValue={config.mentorPanelTitle}
                    className="admin-input w-full"
                  />
                </Field>
                <Field label="CTA label">
                  <input
                    name="mentorPanelCta"
                    defaultValue={config.mentorPanelCta}
                    className="admin-input w-full"
                  />
                </Field>
                <ImageField
                  name="mentorPanelImage"
                  label="Panel image"
                  value={config.mentorPanelImage}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 text-[13px] font-semibold text-navy">
                Mentee steps (4)
              </h3>
              <div className="space-y-3">
                {config.menteeSteps.map((step, i) => (
                  <div
                    key={`mentee-${i}`}
                    className="rounded-xl border border-[#ece9e3] bg-white p-3.5"
                  >
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                      Step {i + 1}
                    </p>
                    <div className="grid gap-2">
                      <input
                        name={`mentee_${i}_num`}
                        defaultValue={step.num}
                        placeholder="01"
                        className="admin-input w-full"
                      />
                      <input
                        name={`mentee_${i}_title`}
                        defaultValue={step.title}
                        placeholder="Title"
                        className="admin-input w-full"
                      />
                      <textarea
                        name={`mentee_${i}_body`}
                        rows={2}
                        defaultValue={step.body}
                        placeholder="Body"
                        className="admin-input w-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-[13px] font-semibold text-navy">
                Mentor steps (4)
              </h3>
              <div className="space-y-3">
                {config.mentorSteps.map((step, i) => (
                  <div
                    key={`mentor-${i}`}
                    className="rounded-xl border border-[#ece9e3] bg-white p-3.5"
                  >
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                      Step {i + 1}
                    </p>
                    <div className="grid gap-2">
                      <input
                        name={`mentor_${i}_num`}
                        defaultValue={step.num}
                        placeholder="01"
                        className="admin-input w-full"
                      />
                      <input
                        name={`mentor_${i}_title`}
                        defaultValue={step.title}
                        placeholder="Title"
                        className="admin-input w-full"
                      />
                      <textarea
                        name={`mentor_${i}_body`}
                        rows={2}
                        defaultValue={step.body}
                        placeholder="Body"
                        className="admin-input w-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          id="journey"
          title="3 · Shared journey (image cards)"
          description="Four end-to-end stages with cover images shown on the page."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <input
                name="journeyEyebrow"
                defaultValue={config.journeyEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Title">
              <input
                name="journeyTitle"
                defaultValue={config.journeyTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Subtitle" className="sm:col-span-2">
              <textarea
                name="journeySubtitle"
                rows={2}
                defaultValue={config.journeySubtitle}
                className="admin-input w-full"
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.journey.map((item, i) => (
              <div
                key={`journey-${i}`}
                className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4"
              >
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Card {i + 1}
                </p>
                <div className="grid gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      name={`journey_${i}_num`}
                      defaultValue={item.num}
                      placeholder="01"
                      className="admin-input w-full"
                    />
                    <input
                      name={`journey_${i}_tag`}
                      defaultValue={item.tag}
                      placeholder="Tag"
                      className="admin-input w-full"
                    />
                  </div>
                  <input
                    name={`journey_${i}_title`}
                    defaultValue={item.title}
                    placeholder="Title"
                    className="admin-input w-full"
                  />
                  <textarea
                    name={`journey_${i}_body`}
                    rows={3}
                    defaultValue={item.body}
                    placeholder="Body"
                    className="admin-input w-full"
                  />
                  <ImageField
                    name={`journey_${i}_image`}
                    label="Cover image"
                    value={item.image}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          id="pillars"
          title="4 · Trust pillars"
          description="Four benefit cards with icon key (shield, calendar, message, book)."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <input
                name="pillarsEyebrow"
                defaultValue={config.pillarsEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Title">
              <input
                name="pillarsTitle"
                defaultValue={config.pillarsTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Link label (→ /features)" className="sm:col-span-2">
              <input
                name="pillarsCtaLabel"
                defaultValue={config.pillarsCtaLabel}
                className="admin-input w-full"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {config.pillars.map((pillar, i) => (
              <div
                key={`pillar-${i}`}
                className="rounded-xl border border-[#ece9e3] bg-white p-4"
              >
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Pillar {i + 1}
                </p>
                <div className="grid gap-2">
                  <select
                    name={`pillar_${i}_icon`}
                    defaultValue={pillar.icon}
                    className="admin-input w-full"
                  >
                    <option value="shield">shield</option>
                    <option value="calendar">calendar</option>
                    <option value="message">message</option>
                    <option value="book">book</option>
                  </select>
                  <input
                    name={`pillar_${i}_title`}
                    defaultValue={pillar.title}
                    className="admin-input w-full"
                  />
                  <textarea
                    name={`pillar_${i}_body`}
                    rows={3}
                    defaultValue={pillar.body}
                    className="admin-input w-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          id="story"
          title="5 · Story / commitment band"
          description="Wide image band with bullets under the dual-path content."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField
              name="storyImage"
              label="Background image"
              value={config.storyImage}
            />
            <div className="grid gap-3">
              <Field label="Eyebrow">
                <input
                  name="storyEyebrow"
                  defaultValue={config.storyEyebrow}
                  className="admin-input w-full"
                />
              </Field>
              <Field label="Title">
                <input
                  name="storyTitle"
                  defaultValue={config.storyTitle}
                  className="admin-input w-full"
                />
              </Field>
            </div>
            <Field label="Body" className="sm:col-span-2">
              <textarea
                name="storyBody"
                rows={3}
                defaultValue={config.storyBody}
                className="admin-input w-full"
              />
            </Field>
            {storyBullets.map((bullet, i) => (
              <Field key={`bullet-${i}`} label={`Bullet ${i + 1}`}>
                <input
                  name={`story_bullet_${i}`}
                  defaultValue={bullet}
                  className="admin-input w-full"
                />
              </Field>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          id="faq"
          title="6 · FAQ"
          description="Up to 8 questions. Leave a row blank to omit it."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <input
                name="faqEyebrow"
                defaultValue={config.faqEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Title">
              <input
                name="faqTitle"
                defaultValue={config.faqTitle}
                className="admin-input w-full"
              />
            </Field>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={`faq-${i}`}
                className="rounded-xl border border-[#ece9e3] bg-[#faf9f7] p-4"
              >
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  FAQ {i + 1}
                  {i >= (defaults.faqs.length || 5) ? " (optional)" : ""}
                </p>
                <div className="grid gap-2">
                  <input
                    name={`faq_${i}_q`}
                    defaultValue={faq.q}
                    placeholder="Question"
                    className="admin-input w-full"
                  />
                  <textarea
                    name={`faq_${i}_a`}
                    rows={2}
                    defaultValue={faq.a}
                    placeholder="Answer"
                    className="admin-input w-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          id="cta"
          title="7 · Closing CTA"
          description="Final conversion band at the bottom of the page."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <input
                name="ctaEyebrow"
                defaultValue={config.ctaEyebrow}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Title">
              <input
                name="ctaTitle"
                defaultValue={config.ctaTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Body" className="sm:col-span-2">
              <textarea
                name="ctaBody"
                rows={2}
                defaultValue={config.ctaBody}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Primary CTA">
              <input
                name="ctaPrimary"
                defaultValue={config.ctaPrimary}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Secondary CTA (pricing)">
              <input
                name="ctaSecondary"
                defaultValue={config.ctaSecondary}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Tertiary CTA (mentors)" className="sm:col-span-2">
              <input
                name="ctaTertiary"
                defaultValue={config.ctaTertiary}
                className="admin-input w-full"
              />
            </Field>
          </div>
        </SectionCard>

        <div className="sticky bottom-3 z-20 flex justify-end">
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 text-[13px] font-semibold text-white shadow-lg shadow-navy/25 transition hover:bg-[#1c2638]"
            style={{ color: "#ffffff" }}
          >
            <Save size={15} />
            Save How it works
          </button>
        </div>
      </form>
    </div>
  );
}
