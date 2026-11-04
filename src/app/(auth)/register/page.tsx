"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { ChipMultiSelect } from "@/components/ui/ChipMultiSelect";
import { CountrySelect, CurrencySelect } from "@/components/ui/LocaleSelects";

type Taxonomy = {
  skills: { id: string; name: string }[];
  technologies: { id: string; name: string }[];
  industries: { id: string; name: string }[];
  certifications: { id: string; name: string }[];
};

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = (params.get("role") as "mentee" | "mentor" | null) || null;
  const [role, setRole] = useState<"mentee" | "mentor" | null>(initialRole);
  const [tax, setTax] = useState<Taxonomy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [technologyIds, setTechnologyIds] = useState<string[]>([]);
  const [industryIds, setIndustryIds] = useState<string[]>([]);
  const [certificationIds, setCertificationIds] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/taxonomies")
      .then((r) => r.json())
      .then(setTax)
      .catch(() => setTax(null));
  }, []);

  const title = useMemo(() => {
    if (role === "mentor") return "Become a mentor";
    if (role === "mentee") return "Start your free trial";
    return "Create your account";
  }, [role]);

  const subtitle = useMemo(() => {
    if (role === "mentor") return "Share your expertise with mentees who need guidance.";
    if (role === "mentee") return "7 days free — then choose the plan that fits.";
    return "Select the account type that matches your goal.";
  }, [role]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!role) return;

    if (skillIds.length === 0) {
      setError("Please select at least one skill.");
      return;
    }
    if (technologyIds.length === 0) {
      setError("Please select at least one technology.");
      return;
    }
    if (role === "mentor" && industryIds.length === 0) {
      setError("Please select at least one industry.");
      return;
    }
    if (role === "mentor" && certificationIds.length === 0) {
      setError("Please select at least one certification.");
      return;
    }

    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      role,
      firstName: String(form.get("firstName") || ""),
      lastName: String(form.get("lastName") || ""),
      email: String(form.get("email") || ""),
      mobile: String(form.get("mobile") || ""),
      password: String(form.get("password") || ""),
      townCity: String(form.get("townCity") || ""),
      postalCode: String(form.get("postalCode") || ""),
      country: String(form.get("country") || ""),
      currency: String(form.get("currency") || "GBP"),
      skillIds,
      technologyIds,
      industryIds,
      certificationIds,
      companyWorked: String(form.get("companyWorked") || ""),
      availability: String(form.get("availability") || ""),
      yearsExperience: Number(form.get("yearsExperience") || 0),
      hourlyRate: Number(form.get("hourlyRate") || 0),
      plan: String(form.get("plan") || params.get("plan") || "freemium"),
    };

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Registration failed.");
      return;
    }
    router.push("/login?registered=1");
  }

  if (!role) {
    return (
      <>
        <div className="border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
            Step 1 of 2
          </p>
          <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <div className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole("mentee")}
              className="rounded-2xl border border-line bg-white px-5 py-6 text-left transition hover:border-navy/30 hover:shadow-[var(--shadow-soft)]"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                I need guidance
              </p>
              <p className="mt-2 font-display text-2xl text-navy">Mentee</p>
              <p className="mt-2 text-sm text-ink-soft">
                Get mentored for interviews, projects, and career moves.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setRole("mentor")}
              className="rounded-2xl border border-line bg-white px-5 py-6 text-left transition hover:border-navy/30 hover:shadow-[var(--shadow-soft)]"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                I can guide others
              </p>
              <p className="mt-2 font-display text-2xl text-navy">Mentor</p>
              <p className="mt-2 text-sm text-ink-soft">
                Share your experience and help mentees grow.
              </p>
            </button>
          </div>
          <p className="mt-8 text-center text-sm text-ink-soft">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-navy">
              Login
            </Link>
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
            Step 2 of 2 · {role === "mentor" ? "Mentor" : "Mentee"}
          </p>
          <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setRole(null)}
          className="rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium text-ink-soft transition hover:text-navy sm:px-3.5 sm:py-2 sm:text-sm"
        >
          Change type
        </button>
      </div>

      <form onSubmit={onSubmit} className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">First Name</label>
            <input name="firstName" required className="input-field" placeholder="First Name" />
          </div>
          <div>
            <label className="label-field">Last Name</label>
            <input name="lastName" required className="input-field" placeholder="Last Name" />
          </div>
          <div>
            <label className="label-field">Email</label>
            <input name="email" type="email" required className="input-field" placeholder="Email" />
          </div>
          <div>
            <label className="label-field">Mobile Number</label>
            <input name="mobile" required className="input-field" placeholder="Mobile Number" />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              className="input-field"
              placeholder="Password"
            />
          </div>
          <div>
            <label className="label-field">Town / City</label>
            <input name="townCity" className="input-field" placeholder="Town/city" />
          </div>

          <ChipMultiSelect
            label="Skills"
            hint="Tap to select one or more"
            options={tax?.skills || []}
            value={skillIds}
            onChange={setSkillIds}
            required
          />
          <ChipMultiSelect
            label="Technologies"
            hint="Tools and platforms you use"
            options={tax?.technologies || []}
            value={technologyIds}
            onChange={setTechnologyIds}
            required
          />

          {role === "mentor" && (
            <>
              <div>
                <label className="label-field">Company worked</label>
                <input name="companyWorked" className="input-field" placeholder="Company" />
              </div>
              <div>
                <label className="label-field">Availability</label>
                <input
                  name="availability"
                  className="input-field"
                  placeholder="e.g. 8am – 5pm"
                />
              </div>
              <ChipMultiSelect
                label="Industries"
                hint="Where you’ve worked"
                options={tax?.industries || []}
                value={industryIds}
                onChange={setIndustryIds}
                required
              />
              <ChipMultiSelect
                label="Certifications"
                hint="Select all that apply"
                options={tax?.certifications || []}
                value={certificationIds}
                onChange={setCertificationIds}
                required
              />
              <div>
                <label className="label-field">Years of experience</label>
                <input
                  name="yearsExperience"
                  type="number"
                  min={0}
                  required
                  className="input-field"
                  placeholder="Years"
                />
              </div>
              <div>
                <label className="label-field">Hourly rate</label>
                <input
                  name="hourlyRate"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  className="input-field"
                  placeholder="Rate"
                />
              </div>
            </>
          )}

          <div>
            <label className="label-field">Zip / Postal Code</label>
            <input
              name="postalCode"
              required={role === "mentee"}
              className="input-field"
              placeholder="Postal code"
            />
          </div>
          <CountrySelect required defaultValue="United Kingdom" />
          <CurrencySelect defaultValue="GBP" />
        </div>

        <p className="mt-5 text-xs leading-relaxed text-muted">
          Your email and phone number will not be visible to members. Free plan
          will auto-renew to Medium membership unless cancelled. By proceeding,
          you agree to the Terms of Service and Privacy Policy.
        </p>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary mt-6 w-full sm:w-auto">
          {loading ? "Creating account…" : "Sign up"}
        </button>
        <p className="mt-6 text-center text-sm text-ink-soft sm:text-left">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-navy">
            Login
          </Link>
        </p>
      </form>
    </>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterInner />
    </Suspense>
  );
}
