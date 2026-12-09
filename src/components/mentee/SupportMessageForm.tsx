"use client";

import { useState } from "react";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import { sendMenteeSupportMessage } from "@/app/mentee/actions";
import { rethrowRedirect } from "@/lib/action-result";
import {
  collectErrors,
  firstError,
  required,
  type FieldErrors,
} from "@/lib/form-validation";
import { cn } from "@/lib/utils";

export function SupportMessageForm() {
  const toast = useToast();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const message = String(form.get("message") || "");
    const nextErrors = collectErrors([
      ["message", required(message, "Message")],
    ]);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError(firstError(nextErrors));
      toast.error("Add a message first");
      return;
    }
    setPending(true);
    setError(null);
    try {
      toast.success("Message sent");
      await sendMenteeSupportMessage(form);
      formEl.reset();
      setPending(false);
    } catch (err) {
      rethrowRedirect(err);
      setPending(false);
      setError("Could not send. Please try again.");
      toast.error("Couldn’t send message");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-line bg-white p-5"
    >
      <Field label="Subject">
        <input
          name="subject"
          className="input-field"
          placeholder="e.g. Need more detail on CGI interview notes"
        />
      </Field>
      <Field label="Message *">
        <textarea
          name="message"
          rows={5}
          className={cn(
            "input-field",
            fieldErrors.message && "border-danger/50",
          )}
          placeholder="How can we help?"
        />
        {fieldErrors.message ? (
          <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.message}</p>
        ) : null}
      </Field>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button
        type="submit"
        loading={pending}
        loadingText="Sending…"
        className="h-10 rounded-md"
      >
        Send message
      </Button>
    </form>
  );
}
