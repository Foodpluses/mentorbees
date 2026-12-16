import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  CreditCard,
  FileText,
  Image as ImageIcon,
  Mail,
  Settings2,
  Tags,
} from "lucide-react";
import { AdminSectionHeader, Field } from "@/components/admin/AdminForm";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { StatusPill, Tray } from "@/components/ui/Surface";
import { requireAdmin } from "@/lib/admin";
import {
  getAppConfig,
  getSmtpConfig,
  toPublicSmtpConfig,
} from "@/lib/email/settings";
import { getPaymentConfig } from "@/lib/payments/settings";
import { saveAppSettings } from "@/app/admin/settings/actions";

export const dynamic = "force-dynamic";

const hubs = [
  {
    href: "/admin/settings/landing",
    title: "Landing hero & slides",
    description: "Edit homepage hero copy and the 5 rotating education photos.",
    icon: ImageIcon,
  },
  {
    href: "/admin/settings/how-it-works",
    title: "How it works page",
    description: "Hero, dual paths, journey images, pillars, FAQ, and CTAs.",
    icon: Compass,
  },
  {
    href: "/admin/settings/email",
    title: "Email / SMTP",
    description: "Credentials used for signup OTP and transactional mail.",
    icon: Mail,
  },
  {
    href: "/admin/settings/payments",
    title: "Payment gateways",
    description: "Stripe and Paystack test/live keys and active mode.",
    icon: CreditCard,
  },
  {
    href: "/admin/companies",
    title: "Companies",
    description: "Company directory and interview question bank.",
    icon: Building2,
  },
  {
    href: "/admin/taxonomies",
    title: "Skills & tags",
    description: "Skills, technologies, industries, and certifications.",
    icon: Tags,
  },
  {
    href: "/admin/settings/legal",
    title: "Terms & Privacy",
    description: "Edit Terms of Service and Privacy Policy shown on signup.",
    icon: FileText,
  },
];

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [app, smtp, payments] = await Promise.all([
    getAppConfig(),
    getSmtpConfig(),
    getPaymentConfig(),
  ]);
  const smtpPublic = toPublicSmtpConfig(smtp);
  const smtpReady = smtpPublic.enabled && Boolean(smtpPublic.host);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="App settings"
        description="Configure email, payments, landing hero slides, and the catalog data that powers Mentorbees."
      />

      <Tray>
        <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {hubs.map((hub) => {
            const Icon = hub.icon;
            return (
              <Link
                key={hub.href}
                href={hub.href}
                className="mb-card mb-card-interactive group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f2ee] text-navy transition group-hover:bg-navy group-hover:text-white">
                      <Icon size={16} />
                    </span>
                    <ArrowUpRight
                      size={15}
                      className="text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
                    />
                  </div>
                  <h2 className="mt-4 text-[14.5px] font-semibold text-navy">
                    {hub.title}
                  </h2>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                    {hub.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </Tray>

      <Tray>
        <section className="mb-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-honey/15 text-navy">
                <Settings2 size={15} />
              </span>
              <div>
                <h2 className="text-[14.5px] font-semibold text-navy">
                  Signup &amp; site configuration
                </h2>
                <p className="text-[12px] text-muted">
                  OTP verification, support address, and mentor application notices
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill tone={smtpReady ? "success" : "warn"}>
                {smtpReady ? "SMTP ready" : "SMTP not ready"}
              </StatusPill>
              <StatusPill tone={payments.enabled ? "success" : "neutral"}>
                {payments.enabled ? "Payments live" : "Payments off"}
              </StatusPill>
            </div>
          </div>

          <form
            action={saveAppSettings}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-3 text-[13px] font-medium text-navy sm:col-span-2">
              <input
                type="checkbox"
                name="otpEnabled"
                defaultChecked={app.otpEnabled}
                className="h-4 w-4 rounded border-line accent-navy"
              />
              Require email OTP verification on signup
            </label>
            <Field label="OTP expiry (minutes)">
              <input
                name="otpTtlMinutes"
                type="number"
                min={3}
                max={60}
                defaultValue={app.otpTtlMinutes}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Support email">
              <input
                name="supportEmail"
                type="email"
                defaultValue={app.supportEmail}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Site name">
              <input
                name="siteName"
                defaultValue={app.siteName}
                className="admin-input w-full"
              />
            </Field>
            <Field
              label="Mentor onboarding notify email"
              className="sm:col-span-2"
            >
              <input
                name="mentorOnboardingNotifyEmail"
                type="email"
                placeholder="ops@yourcompany.com"
                defaultValue={app.mentorOnboardingNotifyEmail}
                className="admin-input w-full"
              />
              <p className="mt-1.5 text-[12px] text-muted">
                Receives a branded email with key applicant details every time
                someone applies as a mentor. Leave blank to disable notices.
              </p>
            </Field>
            <div className="flex justify-end pt-1 sm:col-span-2">
              <SubmitButton loadingText="Saving settings…">
                Save app settings
              </SubmitButton>
            </div>
          </form>
        </section>
      </Tray>
    </div>
  );
}
