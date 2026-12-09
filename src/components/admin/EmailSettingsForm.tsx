"use client";

import { Mail, Send, ShieldCheck } from "lucide-react";
import { useState } from "react";
import {
  saveEmailSettings,
  sendTestEmail,
} from "@/app/admin/settings/email/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { Tray } from "@/components/ui/Surface";
import { useToast } from "@/components/ui/toast";

type SmtpFormConfig = {
  enabled: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  fromName: string;
  fromEmail: string;
};

export function EmailSettingsForm({ config }: { config: SmtpFormConfig }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [testPending, setTestPending] = useState(false);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await saveEmailSettings(fd);
      toast.success("SMTP settings saved");
    } catch {
      toast.error("Couldn’t save SMTP settings");
    } finally {
      setPending(false);
    }
  }

  async function onSendTest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (testPending) return;
    setTestPending(true);
    const fd = new FormData(e.currentTarget);
    try {
      await sendTestEmail(fd);
      toast.success("Test email sent");
    } catch {
      toast.error("Test email failed", "Check SMTP credentials.");
    } finally {
      setTestPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSave} className="space-y-4">
        <Tray>
          <div className="mb-card p-5 sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-line pb-4">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-honey/15 text-navy">
                <Mail size={15} />
              </span>
              <div>
                <h2 className="text-[14.5px] font-semibold text-navy">
                  SMTP server credentials
                </h2>
                <p className="text-[12px] text-muted">
                  Used for signup verification codes, invites, and mentor notices
                </p>
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2.5 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-3 text-[13px] font-medium text-navy">
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={config.enabled}
                className="h-4 w-4 rounded border-line accent-navy"
              />
              Enable outbound email (required for signup OTP)
            </label>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="SMTP host">
                <input
                  name="host"
                  defaultValue={config.host}
                  className="admin-input w-full"
                  placeholder="smtp.gmail.com"
                />
              </Field>
              <Field label="Port">
                <input
                  name="port"
                  type="number"
                  defaultValue={config.port}
                  className="admin-input w-full"
                />
              </Field>
              <Field label="Username">
                <input
                  name="user"
                  defaultValue={config.user}
                  className="admin-input w-full"
                  placeholder="mailer@mentorbees.com"
                  autoComplete="off"
                />
              </Field>
              <PasswordField
                name="password"
                label="Password"
                required={false}
                minLength={0}
                defaultValue={config.password}
                placeholder="SMTP password"
                autoComplete="new-password"
                inputClassName="admin-input"
              />
              <Field label="From name">
                <input
                  name="fromName"
                  defaultValue={config.fromName}
                  className="admin-input w-full"
                  placeholder="Mentorbees"
                />
              </Field>
              <Field label="From email">
                <input
                  name="fromEmail"
                  type="email"
                  defaultValue={config.fromEmail}
                  className="admin-input w-full"
                  placeholder="noreply@mentorbees.com"
                />
              </Field>
              <label className="flex items-center gap-2.5 rounded-xl border border-line bg-[#faf9f7] px-3.5 py-3 text-[13px] font-medium text-navy md:col-span-2">
                <input
                  type="checkbox"
                  name="secure"
                  defaultChecked={config.secure}
                  className="h-4 w-4 rounded border-line accent-navy"
                />
                <ShieldCheck size={14} className="text-emerald-600" />
                Use TLS / SSL (secure connection)
              </label>
            </div>

            <div className="mt-5 flex justify-end border-t border-line pt-4">
              <Button
                type="submit"
                loading={pending}
                loadingText="Saving SMTP…"
              >
                Save SMTP settings
              </Button>
            </div>
          </div>
        </Tray>
      </form>

      <Tray>
        <form
          onSubmit={onSendTest}
          className="mb-card flex flex-wrap items-end gap-3 p-5 sm:p-6"
        >
          <Field label="Send a test email to" className="min-w-[240px] flex-1">
            <input
              name="to"
              type="email"
              required
              placeholder="you@example.com"
              className="admin-input w-full"
              autoComplete="email"
            />
          </Field>
          <Button
            type="submit"
            variant="secondary"
            loading={testPending}
            loadingText="Sending test…"
          >
            <Send size={13.5} />
            Send test email
          </Button>
        </form>
      </Tray>
    </div>
  );
}
