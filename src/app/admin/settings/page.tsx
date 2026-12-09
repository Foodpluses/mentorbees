import Link from "next/link";
import {
  Building2,
  CreditCard,
  Image as ImageIcon,
  Mail,
  Settings2,
  Tags,
} from "lucide-react";
import { AdminSectionHeader } from "@/components/admin/AdminForm";
import { requireAdmin } from "@/lib/admin";
import {
  getAppConfig,
  getSmtpConfig,
  toPublicSmtpConfig,
} from "@/lib/email/settings";
import { getPaymentConfig } from "@/lib/payments/settings";
import { saveAppSettings } from "@/app/admin/settings/actions";
import { Field } from "@/components/admin/AdminForm";

export const dynamic = "force-dynamic";

const hubs = [
  {
    href: "/admin/settings/landing",
    title: "Landing hero & slides",
    description: "Edit homepage hero copy and the 5 rotating education photos.",
    icon: ImageIcon,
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
    title: "Skills & taxonomies",
    description: "Skills, technologies, industries, and certifications.",
    icon: Tags,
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

  return (
    <div className="space-y-8">
      <AdminSectionHeader
        title="App settings"
        description="Configure email, payments, and the catalog data that powers signup and the mentee portal."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {hubs.map((hub) => {
          const Icon = hub.icon;
          return (
            <Link
              key={hub.href}
              href={hub.href}
              className="rounded-xl border border-line bg-white p-5 transition hover:border-navy/20 hover:shadow-[0_10px_28px_rgba(12,20,34,0.05)]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#eef1f5] text-navy">
                <Icon size={16} />
              </span>
              <h2 className="mt-4 text-[15px] font-semibold text-navy">
                {hub.title}
              </h2>
              <p className="mt-1 text-[13px] text-ink-soft">{hub.description}</p>
            </Link>
          );
        })}
      </div>

      <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Settings2 size={16} className="text-honey-deep" />
          <h2 className="text-sm font-semibold text-navy">Signup & site</h2>
        </div>
        <p className="mb-5 text-[13px] text-ink-soft">
          OTP runs when enabled here and SMTP is configured
          {smtpPublic.enabled && smtpPublic.host
            ? " (email ready)."
            : " (SMTP not ready yet)."}{" "}
          Payments {payments.enabled ? "enabled" : "disabled"}. Mentor
          applications can notify a dedicated inbox below.
        </p>
        <form action={saveAppSettings} className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium text-navy sm:col-span-2">
            <input
              type="checkbox"
              name="otpEnabled"
              defaultChecked={app.otpEnabled}
              className="h-4 w-4 rounded border-line"
            />
            Require email OTP on signup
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
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
              style={{ color: "#ffffff" }}
            >
              Save app settings
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
