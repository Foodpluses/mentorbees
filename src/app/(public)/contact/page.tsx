"use client";

import { FormEvent, useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message"),
      }),
    });
    setLoading(false);
    setStatus(res.ok ? "ok" : "error");
    if (res.ok) e.currentTarget.reset();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <h1 className="font-display text-4xl text-navy">Contact us</h1>
      <p className="mt-3 text-ink-soft">
        Drop us a message and we&apos;ll get back within one business day.
      </p>
      <form
        onSubmit={onSubmit}
        className="mt-10 space-y-4 rounded-[1.75rem] border border-line bg-white p-6 shadow-[var(--shadow)] md:p-8"
      >
        <div>
          <label className="label-field">Your Name *</label>
          <input name="name" required className="input-field" />
        </div>
        <div>
          <label className="label-field">Your Email *</label>
          <input name="email" type="email" required className="input-field" />
        </div>
        <div>
          <label className="label-field">Your Phone Number *</label>
          <input name="phone" required className="input-field" />
        </div>
        <div>
          <label className="label-field">Your Message *</label>
          <textarea name="message" required rows={5} className="input-field" />
        </div>
        {status === "ok" && (
          <p className="text-sm text-success">Message sent. Thank you.</p>
        )}
        {status === "error" && (
          <p className="text-sm text-danger">Something went wrong. Try again.</p>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
