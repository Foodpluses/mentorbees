"use client";

import { useState } from "react";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import { createMenteeJobPost } from "@/app/mentee/actions";
import { rethrowRedirect } from "@/lib/action-result";
import {
  collectErrors,
  firstError,
  required,
  type FieldErrors,
} from "@/lib/form-validation";
import { cn } from "@/lib/utils";

export function NewPostForm({
  industries,
  skills,
}: {
  industries: { id: string; name: string }[];
  skills: { id: string; name: string }[];
}) {
  const toast = useToast();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const title = String(form.get("title") || "");
    const description = String(form.get("description") || "");
    const nextErrors = collectErrors([
      ["title", required(title, "Title")],
      ["description", required(description, "Description")],
    ]);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError(firstError(nextErrors));
      toast.error("Check the highlighted fields");
      return;
    }
    setPending(true);
    setError(null);
    try {
      toast.info("Publishing…");
      await createMenteeJobPost(form);
      toast.success("Request published");
    } catch (err) {
      rethrowRedirect(err);
      setPending(false);
      setError("Could not publish. Please try again.");
      toast.error("Couldn’t publish request");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-line bg-white p-5 sm:p-6"
    >
      <Field label="Title *">
        <input
          name="title"
          className={cn("input-field", fieldErrors.title && "border-danger/50")}
          placeholder="e.g. Need help with a registration user story"
        />
        {fieldErrors.title ? (
          <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.title}</p>
        ) : null}
      </Field>
      <Field label="Description *">
        <textarea
          name="description"
          rows={6}
          className={cn(
            "input-field",
            fieldErrors.description && "border-danger/50",
          )}
          placeholder="Context, acceptance criteria, and what kind of help you need."
        />
        {fieldErrors.description ? (
          <p className="mt-1.5 text-[12px] text-danger">
            {fieldErrors.description}
          </p>
        ) : null}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Industry">
          <select name="industryId" className="input-field" defaultValue="">
            <option value="">Optional</option>
            {industries.map((industry) => (
              <option key={industry.id} value={industry.id}>
                {industry.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Skill">
          <select name="skillId" className="input-field" defaultValue="">
            <option value="">Optional</option>
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button
        type="submit"
        loading={pending}
        loadingText="Publishing…"
        className="rounded-md"
      >
        Publish request
      </Button>
    </form>
  );
}
