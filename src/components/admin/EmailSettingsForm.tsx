"use client";

import { useState } from "react";
import {
  saveEmailSettings,
  sendTestEmail,
} from "@/app/admin/settings/email/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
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

export function EmailSettingsForm({
  config,
}: {
  config: SmtpFormConfig;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [testPending, setTestPending] = useState(false);

  return (
    <div className="space-y-6">
      <form
        action={async (fd) => {
          setPending(true);
          try {
            await saveEmailSettings(fd);
            toast.success("SMTP settings saved");
          } catch {
            toast.error("Couldn’t save SMTP settings");
          } finally {
            setPending(false);
          }
        }}
        className="space-y-5"
      >
        <div className="rounded-xl border border-line bg-white p-5">
          <label className="flex items-center gap-2 text-sm font-medium text-navy">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={config.enabled}
              className="h-4 w-4 rounded border-line"
            />
            Enable outbound email (required for signup OTP)
          </label>
        </div>

        <div className="grid gap-4 rounded-xl border border-line bg-white p-5 md:grid-cols-2">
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
          <label className="flex items-center gap-2 text-sm font-medium text-navy md:col-span-2">
            <input
              type="checkbox"
              name="secure"
              defaultChecked={config.secure}
              className="h-4 w-4 rounded border-line"
            />
            Use TLS/SSL (secure)
          </label>
        </div>

        <Button
          type="submit"
          loading={pending}
          loadingText="Saving…"
          className="h-10 rounded-md"
        >
          Save SMTP settings
        </Button>
      </form>

      <form
        action={async (fd) => {
          setTestPending(true);
          try {
            await sendTestEmail(fd);
            toast.success("Test email sent");
          } catch {
            toast.error("Test email failed", "Check SMTP credentials.");
          } finally {
            setTestPending(false);
          }
        }}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-white p-5"
      >
        <Field label="Send test to" className="min-w-[240px] flex-1">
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
          loadingText="Sending…"
          className="h-10 rounded-md"
        >
          Send test email
        </Button>
      </form>
    </div>
  );
}
