"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import {
  collectErrors,
  email as emailRule,
  firstError,
  phone,
  required,
  type FieldErrors,
} from "@/lib/form-validation";
import { cn } from "@/lib/utils";

export default function ContactPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setFormError(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "");
    const emailValue = String(data.get("email") || "");
    const phoneValue = String(data.get("phone") || "");
    const message = String(data.get("message") || "");

    const nextErrors = collectErrors([
      ["name", required(name, "Name")],
      ["email", emailRule(emailValue)],
      ["phone", phone(phoneValue)],
      ["message", required(message, "Message")],
    ]);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setLoading(false);
      setFormError(firstError(nextErrors));
      toast.error("Check the highlighted fields");
      return;
    }

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email: emailValue,
        phone: phoneValue,
        message,
      }),
    });
    setLoading(false);
    if (res.ok) {
      form.reset();
      setFieldErrors({});
      toast.success("Message sent", "We’ll get back within one business day.");
    } else {
      setFormError("Something went wrong. Try again.");
      toast.error("Couldn’t send message");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <h1 className="font-display text-4xl text-navy">Contact us</h1>
      <p className="mt-3 text-ink-soft">
        Drop us a message and we&apos;ll get back within one business day.
      </p>
      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-10 space-y-4 rounded-[1.75rem] border border-line bg-white p-6 shadow-[var(--shadow)] md:p-8"
      >
        <div>
          <label className="label-field">Your Name *</label>
          <input
            name="name"
            className={cn("input-field", fieldErrors.name && "border-danger/50")}
          />
          {fieldErrors.name ? (
            <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.name}</p>
          ) : null}
        </div>
        <div>
          <label className="label-field">Your Email *</label>
          <input
            name="email"
            type="email"
            className={cn("input-field", fieldErrors.email && "border-danger/50")}
          />
          {fieldErrors.email ? (
            <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.email}</p>
          ) : null}
        </div>
        <div>
          <label className="label-field">Your Phone Number *</label>
          <input
            name="phone"
            className={cn("input-field", fieldErrors.phone && "border-danger/50")}
          />
          {fieldErrors.phone ? (
            <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.phone}</p>
          ) : null}
        </div>
        <div>
          <label className="label-field">Your Message *</label>
          <textarea
            name="message"
            rows={5}
            className={cn(
              "input-field",
              fieldErrors.message && "border-danger/50",
            )}
          />
          {fieldErrors.message ? (
            <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.message}</p>
          ) : null}
        </div>
        {formError ? <p className="text-sm text-danger">{formError}</p> : null}
        <Button type="submit" loading={loading} loadingText="Sending…">
          Send message
        </Button>
      </form>
    </div>
  );
}
