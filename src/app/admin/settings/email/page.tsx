import Link from "next/link";
import { AdminSectionHeader } from "@/components/admin/AdminForm";
import { EmailSettingsForm } from "@/components/admin/EmailSettingsForm";
import { requireAdmin } from "@/lib/admin";
import { getSmtpConfig } from "@/lib/email/settings";

export const dynamic = "force-dynamic";

export default async function AdminEmailSettingsPage() {
  await requireAdmin();
  const smtp = await getSmtpConfig();

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Email / SMTP"
        description="Store SMTP credentials used for signup OTP and system mail."
        action={
          <Link
            href="/admin/settings"
            className="inline-flex h-9 items-center rounded-md border border-line px-3 text-[12px] font-semibold text-navy"
          >
            All settings
          </Link>
        }
      />
      <EmailSettingsForm
        config={{
          enabled: smtp.enabled,
          host: smtp.host,
          port: smtp.port,
          secure: smtp.secure,
          user: smtp.user,
          password: smtp.password,
          fromName: smtp.fromName,
          fromEmail: smtp.fromEmail,
        }}
      />
    </div>
  );
}
