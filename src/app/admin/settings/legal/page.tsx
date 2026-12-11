import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, ShieldCheck } from "lucide-react";
import { saveLegalSettingsAction } from "@/app/admin/settings/legal/actions";
import { Field } from "@/components/admin/AdminForm";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PageHeader, Panel, StatusPill } from "@/components/ui/Surface";
import { requireAdmin } from "@/lib/admin";
import { getLegalConfig } from "@/lib/legal/settings";

export const dynamic = "force-dynamic";

export default async function AdminLegalSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const [config, sp] = await Promise.all([getLegalConfig(), searchParams]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Legal & Policies"
        title="Terms & Privacy Policy"
        subline="Edit the legal documents linked from the signup form, footer, and public pages. Separate paragraphs with a blank line."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/settings"
              className="btn-secondary text-[12.5px]"
            >
              <ArrowLeft size={13.5} />
              All settings
            </Link>
            <Link
              href="/terms"
              target="_blank"
              className="btn-secondary text-[12.5px]"
            >
              View Terms
              <ExternalLink size={12.5} />
            </Link>
            <Link
              href="/privacy"
              target="_blank"
              className="btn-secondary text-[12.5px]"
            >
              View Privacy
              <ExternalLink size={12.5} />
            </Link>
          </div>
        }
      />

      {sp.saved === "1" ? (
        <div className="rounded-2xl border border-success/25 bg-[#e6f4ed] px-4 py-3 text-[13px] font-medium text-[#17593c]">
          Legal documents saved and published live.
        </div>
      ) : null}

      <form action={saveLegalSettingsAction} className="space-y-6">
        <Panel
          title="Terms of Service"
          caption="Published at /terms and linked on the signup form."
          badge={
            <StatusPill tone="navy">
              <FileText size={11} className="mr-1 inline" />
              /terms
            </StatusPill>
          }
        >
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Page title">
              <input
                name="termsTitle"
                required
                defaultValue={config.termsTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Effective date label">
              <input
                name="termsEffectiveDate"
                required
                defaultValue={config.termsEffectiveDate}
                placeholder="Effective 01/07/2024"
                className="admin-input w-full"
              />
            </Field>
            <Field
              label="Terms content (blank lines separate paragraphs; prefix a line with ## for a section heading)"
              className="sm:col-span-2"
            >
              <textarea
                name="termsBody"
                required
                rows={10}
                defaultValue={config.termsBody}
                className="admin-input w-full !h-auto py-3 leading-relaxed"
              />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Privacy Policy"
          caption="Published at /privacy and linked on the signup form."
          badge={
            <StatusPill tone="navy">
              <ShieldCheck size={11} className="mr-1 inline" />
              /privacy
            </StatusPill>
          }
        >
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Page title">
              <input
                name="privacyTitle"
                required
                defaultValue={config.privacyTitle}
                className="admin-input w-full"
              />
            </Field>
            <Field label="Effective date label">
              <input
                name="privacyEffectiveDate"
                required
                defaultValue={config.privacyEffectiveDate}
                placeholder="Effective 01/07/2024"
                className="admin-input w-full"
              />
            </Field>
            <Field
              label="Privacy policy content (blank lines separate paragraphs; prefix a line with ## for a section heading)"
              className="sm:col-span-2"
            >
              <textarea
                name="privacyBody"
                required
                rows={10}
                defaultValue={config.privacyBody}
                className="admin-input w-full !h-auto py-3 leading-relaxed"
              />
            </Field>
          </div>
        </Panel>

        <div className="flex justify-end">
          <SubmitButton loadingText="Saving legal documents…">
            Save Terms &amp; Privacy
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
