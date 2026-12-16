"use client";

import { Paperclip, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { ChipMultiSelect } from "@/components/ui/ChipMultiSelect";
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

const DURATION_OPTIONS = [
  "1 session",
  "2–3 sessions",
  "1 week",
  "2 weeks",
  "1 month",
  "Ongoing",
];

const ACCEPT =
  ".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png,image/webp,image/gif,text/plain";

export function NewPostForm({
  industries,
  skills,
  technologies,
}: {
  industries: { id: string; name: string }[];
  skills: { id: string; name: string }[];
  technologies: { id: string; name: string }[];
}) {
  const toast = useToast();
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [technologyIds, setTechnologyIds] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const next = [...files, ...Array.from(list)].slice(0, 5);
    setFiles(next);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const title = String(form.get("title") || "");
    const description = String(form.get("description") || "");
    const nextErrors = collectErrors([
      ["title", required(title, "Subject title")],
      ["description", required(description, "Description")],
    ]);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError(firstError(nextErrors));
      toast.error("Check the highlighted fields");
      return;
    }

    form.delete("technologyIds");
    for (const id of technologyIds) form.append("technologyIds", id);
    form.delete("attachments");
    for (const file of files) form.append("attachments", file);

    setPending(true);
    setError(null);
    try {
      toast.info("Publishing…");
      const result = await createMenteeJobPost(form);
      if (result && result.ok === false) {
        setPending(false);
        setError(result.error);
        toast.error(result.error);
        return;
      }
      toast.success("Request published");
      router.push("/mentee/posts?created=1");
      router.refresh();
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
      encType="multipart/form-data"
      className="space-y-4 rounded-xl border border-line bg-white p-5 sm:p-6"
    >
      <Field label="Subject title *">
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
        <Field label="Duration">
          <select name="duration" className="input-field" defaultValue="">
            <option value="">Select duration</option>
            {DURATION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>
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

      <ChipMultiSelect
        label="Technologies"
        hint="Stack or tools mentors should know"
        options={technologies}
        value={technologyIds}
        onChange={setTechnologyIds}
      />

      <div>
        <p className="label-field">Attachments</p>
        <p className="mb-2 text-[12px] text-muted">
          PDF, Word, JPG, PNG, or TXT — up to 5 files, 8MB each.
        </p>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e4e1db] bg-[#faf9f7] px-4 text-[12.5px] font-semibold text-navy transition hover:border-navy/30">
          <Paperclip size={14} />
          Add files
          <input
            type="file"
            multiple
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {files.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#ece9e3] bg-white px-3 py-2 text-[12.5px]"
              >
                <span className="truncate text-navy">
                  {file.name}
                  <span className="ml-2 text-muted">
                    ({Math.max(1, Math.round(file.size / 1024))} KB)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-[#f4f2ee] hover:text-danger"
                  aria-label={`Remove ${file.name}`}
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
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
