"use client";

import { unstable_rethrow } from "next/navigation";
import { useState } from "react";
import { updateMentorProfile } from "@/app/mentor/actions";
import { Field } from "@/components/admin/AdminForm";
import { Button } from "@/components/ui/Button";
import { ChipMultiSelect } from "@/components/ui/ChipMultiSelect";
import { useToast } from "@/components/ui/toast";

type Option = { id: string; name: string };

type MentorProfileFormProps = {
  initial: {
    firstName: string;
    lastName: string;
    mobile: string;
    townCity: string;
    country: string;
    designation: string;
    companyWorked: string;
    availability: string;
    hourlyRate: number;
    yearsExperience: number;
    bio: string;
    skillIds: string[];
    technologyIds: string[];
    industryIds: string[];
    certificationIds: string[];
  };
  taxonomies: {
    skills: Option[];
    technologies: Option[];
    industries: Option[];
    certifications: Option[];
  };
};

export function MentorProfileForm({
  initial,
  taxonomies,
}: MentorProfileFormProps) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [skillIds, setSkillIds] = useState(initial.skillIds);
  const [technologyIds, setTechnologyIds] = useState(initial.technologyIds);
  const [industryIds, setIndustryIds] = useState(initial.industryIds);
  const [certificationIds, setCertificationIds] = useState(
    initial.certificationIds,
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setError(null);

    if (skillIds.length === 0) {
      setError("Select at least one skill.");
      toast.error("Add at least one skill");
      return;
    }
    if (technologyIds.length === 0) {
      setError("Select at least one technology.");
      toast.error("Add at least one technology");
      return;
    }

    const formData = new FormData(e.currentTarget);
    for (const id of skillIds) formData.append("skillIds", id);
    for (const id of technologyIds) formData.append("technologyIds", id);
    for (const id of industryIds) formData.append("industryIds", id);
    for (const id of certificationIds) formData.append("certificationIds", id);

    setPending(true);
    try {
      await updateMentorProfile(formData);
      toast.success("Profile saved", "Your public mentor card is up to date.");
    } catch (err) {
      unstable_rethrow(err);
      const message =
        err instanceof Error ? err.message : "Could not save profile.";
      setError(message);
      toast.error("Save failed", message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-2xl border border-[#e8e5df] bg-white p-5 sm:p-6">
        <div className="mb-4 border-b border-[#ece9e3] pb-3">
          <h2 className="text-[14.5px] font-semibold text-navy">
            Profile details
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted">
            Basics shown on your public mentor card and booking page.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <input
              name="firstName"
              required
              defaultValue={initial.firstName}
              className="input-field"
            />
          </Field>
          <Field label="Last name">
            <input
              name="lastName"
              required
              defaultValue={initial.lastName}
              className="input-field"
            />
          </Field>
          <Field label="Mobile">
            <input
              name="mobile"
              defaultValue={initial.mobile}
              className="input-field"
            />
          </Field>
          <Field label="Designation">
            <input
              name="designation"
              defaultValue={initial.designation}
              placeholder="e.g. Senior Backend Engineer"
              className="input-field"
            />
          </Field>
          <Field label="Town / City">
            <input
              name="townCity"
              defaultValue={initial.townCity}
              className="input-field"
            />
          </Field>
          <Field label="Country">
            <input
              name="country"
              defaultValue={initial.country}
              className="input-field"
            />
          </Field>
          <Field label="Company worked">
            <input
              name="companyWorked"
              defaultValue={initial.companyWorked}
              placeholder="e.g. Stripe, Barclays"
              className="input-field"
            />
          </Field>
          <Field label="Availability note">
            <input
              name="availability"
              defaultValue={initial.availability}
              placeholder="e.g. Weekday evenings"
              className="input-field"
            />
          </Field>
          <Field label="Hourly rate">
            <input
              name="hourlyRate"
              type="number"
              min={0}
              step="0.01"
              defaultValue={initial.hourlyRate}
              className="input-field"
            />
          </Field>
          <Field label="Years experience">
            <input
              name="yearsExperience"
              type="number"
              min={0}
              defaultValue={initial.yearsExperience}
              className="input-field"
            />
          </Field>
          <Field label="About you" className="sm:col-span-2">
            <textarea
              name="bio"
              rows={4}
              defaultValue={initial.bio}
              placeholder="Share how you help mentees…"
              className="input-field !h-auto py-3"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e8e5df] bg-white p-5 sm:p-6">
        <div className="mb-4 border-b border-[#ece9e3] pb-3">
          <h2 className="text-[14.5px] font-semibold text-navy">
            Skills & expertise
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted">
            These power matching in the mentor directory. Managed options come
            from admin Skills &amp; tags.
          </p>
        </div>

        <div className="space-y-5">
          <ChipMultiSelect
            label="Skills"
            hint="Tap to select one or more"
            options={taxonomies.skills}
            value={skillIds}
            onChange={setSkillIds}
            required
          />
          <ChipMultiSelect
            label="Technologies"
            hint="Languages, frameworks, and tools"
            options={taxonomies.technologies}
            value={technologyIds}
            onChange={setTechnologyIds}
            required
          />
          <ChipMultiSelect
            label="Industries"
            hint="Sectors you have worked in"
            options={taxonomies.industries}
            value={industryIds}
            onChange={setIndustryIds}
          />
          <ChipMultiSelect
            label="Certifications"
            hint="Credentials mentees will see on your profile"
            options={taxonomies.certifications}
            value={certificationIds}
            onChange={setCertificationIds}
          />
        </div>
      </section>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={pending}
          loadingText="Saving profile…"
          className="!px-6"
        >
          Save profile
        </Button>
      </div>
    </form>
  );
}
