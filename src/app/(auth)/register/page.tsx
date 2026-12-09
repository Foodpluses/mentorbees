"use client";

import Link from "next/link";
import {
  unstable_rethrow,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { FormEvent, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { signInAfterRegister } from "@/app/(auth)/register/actions";
import {
  MenteeChoiceScene,
  MentorChoiceScene,
  OtpMailScene,
} from "@/components/illustrations/AuthScenes";
import { ChipMultiSelect } from "@/components/ui/ChipMultiSelect";
import { CountrySelect, CurrencySelect } from "@/components/ui/LocaleSelects";
import { OtpInput } from "@/components/ui/OtpInput";
import { PasswordField } from "@/components/ui/PasswordField";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import {
  collectErrors,
  email as emailRule,
  firstError,
  password as passwordRule,
  passwordsMatch,
  phone,
  required,
  type FieldErrors,
} from "@/lib/form-validation";
import { cn } from "@/lib/utils";

type Taxonomy = {
  skills: { id: string; name: string }[];
  technologies: { id: string; name: string }[];
  industries: { id: string; name: string }[];
  certifications: { id: string; name: string }[];
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12px] text-danger">{message}</p>;
}

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const initialRole = (params.get("role") as "mentee" | "mentor" | null) || null;
  const [role, setRole] = useState<"mentee" | "mentor" | null>(initialRole);
  const [tax, setTax] = useState<Taxonomy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [technologyIds, setTechnologyIds] = useState<string[]>([]);
  const [industryIds, setIndustryIds] = useState<string[]>([]);
  const [certificationIds, setCertificationIds] = useState<string[]>([]);
  const [passwordValue, setPasswordValue] = useState("");
  const [confirmValue, setConfirmValue] = useState("");
  const [pendingPayload, setPendingPayload] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const verifyingRef = useRef(false);

  useEffect(() => {
    fetch("/api/taxonomies")
      .then((r) => r.json())
      .then(setTax)
      .catch(() => setTax(null));
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = window.setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendIn]);

  const title = useMemo(() => {
    if (otpSent) return "Verify your email";
    if (role === "mentor") return "Become a mentor";
    if (role === "mentee") return "Start your free trial";
    return "Create your account";
  }, [role, otpSent]);

  const subtitle = useMemo(() => {
    if (otpSent) {
      return `Enter the 6-digit code we sent to ${String(pendingPayload?.email || "your email")}.`;
    }
    if (role === "mentor") return "Share your expertise with mentees who need guidance.";
    if (role === "mentee") return "7 days free — then choose the plan that fits.";
    return "Select the account type that matches your goal.";
  }, [role, otpSent, pendingPayload]);

  async function completeRegistration(
    payload: Record<string, unknown>,
    otp?: string,
  ) {
    const email = String(payload.email || "")
      .toLowerCase()
      .trim();
    const password = String(payload.password || passwordValue || "");

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, email, password, otp }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Registration failed.");
    }

    if (!email || !password) {
      toast.success("Account created", "Please sign in to continue.");
      router.push("/login?registered=1");
      return;
    }

    const role = String(payload.role || "");
    const redirectTo = role === "mentor" ? "/mentor" : "/dashboard";
    toast.success(
      "Welcome aboard",
      role === "mentor" ? "Taking you to your mentor application…" : "Signing you in…",
    );
    const session = await signInAfterRegister(email, password, redirectTo);
    // Successful sign-in redirects via the server action. Only land here on failure.
    if (session && "ok" in session && !session.ok) {
      toast.info("Account created", "Please sign in to continue.");
      router.push("/login?registered=1");
    }
  }

  async function requestOtp(payload: Record<string, unknown>) {
    const res = await fetch("/api/register/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: payload.email,
        firstName: payload.firstName,
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      otpRequired?: boolean;
      error?: string;
      ttlMinutes?: number;
    };
    if (!res.ok) {
      throw new Error(data.error || "Could not send verification code.");
    }
    if (data.otpRequired) {
      toast.success("Code sent", "Check your email for the 6-digit code.");
    }
    return data;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!role) return;

    const form = new FormData(e.currentTarget);
    const firstName = String(form.get("firstName") || "");
    const lastName = String(form.get("lastName") || "");
    const emailValue = String(form.get("email") || "");
    const mobile = String(form.get("mobile") || "");
    const passwordValueForm = passwordValue || String(form.get("password") || "");
    const confirmPassword = confirmValue || String(form.get("confirmPassword") || "");
    const townCity = String(form.get("townCity") || "");
    const postalCode = String(form.get("postalCode") || "");
    const country = String(form.get("country") || "");
    const companyWorked = String(form.get("companyWorked") || "");
    const availability = String(form.get("availability") || "");
    const yearsExperience = String(form.get("yearsExperience") || "");
    const hourlyRate = String(form.get("hourlyRate") || "");

    const checks: Array<[string, string | null]> = [
      ["firstName", required(firstName, "First name")],
      ["lastName", required(lastName, "Last name")],
      ["email", emailRule(emailValue)],
      ["mobile", phone(mobile)],
      ["password", passwordRule(passwordValueForm)],
      ["confirmPassword", passwordsMatch(passwordValueForm, confirmPassword)],
      ["townCity", required(townCity, "Town / city")],
      ["country", required(country, "Country")],
      [
        "skills",
        skillIds.length === 0 ? "Select at least one skill." : null,
      ],
      [
        "technologies",
        technologyIds.length === 0 ? "Select at least one technology." : null,
      ],
    ];

    if (role === "mentee") {
      checks.push(["postalCode", required(postalCode, "Postal code")]);
    }
    if (role === "mentor") {
      checks.push(
        ["companyWorked", required(companyWorked, "Company worked")],
        ["availability", required(availability, "Availability")],
        [
          "industries",
          industryIds.length === 0 ? "Select at least one industry." : null,
        ],
        [
          "certifications",
          certificationIds.length === 0
            ? "Select at least one certification."
            : null,
        ],
        [
          "yearsExperience",
          !yearsExperience || Number(yearsExperience) < 0
            ? "Enter years of experience."
            : null,
        ],
        [
          "hourlyRate",
          !hourlyRate || Number(hourlyRate) <= 0
            ? "Enter a valid hourly rate."
            : null,
        ],
      );
    }

    const nextErrors = collectErrors(checks);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setError(firstError(nextErrors));
      toast.error("Check the highlighted fields");
      return;
    }

    setLoading(true);
    setError(null);
    const payload = {
      role,
      firstName,
      lastName,
      email: emailValue,
      mobile,
      password: passwordValueForm,
      townCity,
      postalCode,
      country,
      currency: String(form.get("currency") || "GBP"),
      skillIds,
      technologyIds,
      industryIds,
      certificationIds,
      companyWorked,
      availability,
      yearsExperience: Number(yearsExperience || 0),
      hourlyRate: Number(hourlyRate || 0),
      plan: String(form.get("plan") || params.get("plan") || "freemium"),
    };

    try {
      const otpResult = await requestOtp(payload);
      if (!otpResult.otpRequired) {
        await completeRegistration(payload);
        return;
      }
      setPendingPayload(payload);
      setOtpSent(true);
      setResendIn(60);
    } catch (err) {
      unstable_rethrow(err);
      const message =
        err instanceof Error ? err.message : "Registration failed.";
      setError(message);
      toast.error("Couldn’t continue", message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtpCode(code: string) {
    const trimmed = code.trim();
    if (!pendingPayload || verifyingRef.current) return;
    if (!/^\d{6}$/.test(trimmed)) {
      setError("Enter the 6-digit code from your email.");
      toast.error("Enter the 6-digit code");
      return;
    }
    verifyingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      await completeRegistration(
        {
          ...pendingPayload,
          password:
            String(pendingPayload.password || "") || passwordValue,
        },
        trimmed,
      );
    } catch (err) {
      unstable_rethrow(err);
      const message =
        err instanceof Error ? err.message : "Verification failed.";
      setError(message);
      toast.error("Verification failed", message);
      setOtpCode("");
      setLoading(false);
      verifyingRef.current = false;
    }
  }

  async function onVerifyOtp(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    await verifyOtpCode(otpCode.trim());
  }

  async function onResendOtp() {
    if (!pendingPayload || resendIn > 0) return;
    setLoading(true);
    setError(null);
    try {
      await requestOtp(pendingPayload);
      setResendIn(60);
      toast.info("New code sent");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not resend code.";
      setError(message);
      toast.error("Resend failed", message);
    } finally {
      setLoading(false);
    }
  }

  if (!role) {
    return (
      <>
        <div className="border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
            Step 1 of 3
          </p>
          <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <div className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole("mentee")}
              className="group overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:border-navy/30 hover:shadow-[var(--shadow-soft)]"
            >
              <div className="border-b border-line/80 bg-[#f7f8fa] p-3">
                <MenteeChoiceScene className="mx-auto max-w-[200px]" />
              </div>
              <div className="px-5 py-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                  I need guidance
                </p>
                <p className="mt-2 font-display text-2xl text-navy">Mentee</p>
                <p className="mt-2 text-sm text-ink-soft">
                  Get mentored for interviews, projects, and career moves.
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setRole("mentor")}
              className="group overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:border-navy/30 hover:shadow-[var(--shadow-soft)]"
            >
              <div className="border-b border-line/80 bg-[#f7f8fa] p-3">
                <MentorChoiceScene className="mx-auto max-w-[200px]" />
              </div>
              <div className="px-5 py-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-honey-deep">
                  I can guide others
                </p>
                <p className="mt-2 font-display text-2xl text-navy">Mentor</p>
                <p className="mt-2 text-sm text-ink-soft">
                  Share your experience and help mentees grow.
                </p>
              </div>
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

  if (otpSent && pendingPayload) {
    return (
      <>
        <div className="border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
          <div className="mx-auto mb-4 max-w-[220px] sm:max-w-[260px]">
            <OtpMailScene />
          </div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
            Step 3 of 3 · Verify email
          </p>
          <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <form
          onSubmit={onVerifyOtp}
          className="mx-auto max-w-md px-4 py-8 sm:px-6 md:px-8"
        >
          <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Verification code
          </p>
          <OtpInput
            value={otpCode}
            disabled={loading}
            onChange={(next) => {
              if (loading || verifyingRef.current) return;
              setOtpCode(next);
            }}
            onComplete={(code) => {
              if (loading || verifyingRef.current) return;
              setOtpCode(code);
              void verifyOtpCode(code);
            }}
          />
          <p className="mt-3 text-center text-[12px] text-muted">
            {loading
              ? "Creating your account…"
              : "Code verifies automatically when all 6 digits are entered."}
          </p>
          {error ? (
            <p className="mt-3 text-center text-sm text-danger">{error}</p>
          ) : null}
          <Button
            type="submit"
            loading={loading}
            loadingText="Creating your account…"
            className="mt-6"
            fullWidth
            disabled={otpCode.length !== 6 || loading}
          >
            Verify & create account
          </Button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-soft">
            <button
              type="button"
              disabled={loading || resendIn > 0}
              onClick={() => void onResendOtp()}
              className="font-semibold text-navy disabled:pointer-events-none disabled:text-muted disabled:opacity-55"
            >
              {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtpCode("");
                setPendingPayload(null);
                setError(null);
                verifyingRef.current = false;
              }}
              className="font-medium text-ink-soft hover:text-navy"
            >
              Edit details
            </button>
          </div>
        </form>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
            Step 2 of 3 · {role === "mentor" ? "Mentor" : "Mentee"}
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

      <form onSubmit={onSubmit} noValidate className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">First Name *</label>
            <input
              name="firstName"
              className={cn("input-field", fieldErrors.firstName && "border-danger/50")}
              placeholder="First Name"
            />
            <FieldError message={fieldErrors.firstName} />
          </div>
          <div>
            <label className="label-field">Last Name *</label>
            <input
              name="lastName"
              className={cn("input-field", fieldErrors.lastName && "border-danger/50")}
              placeholder="Last Name"
            />
            <FieldError message={fieldErrors.lastName} />
          </div>
          <div>
            <label className="label-field">Email *</label>
            <input
              name="email"
              type="email"
              className={cn("input-field", fieldErrors.email && "border-danger/50")}
              placeholder="Email"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <label className="label-field">Mobile Number *</label>
            <input
              name="mobile"
              className={cn("input-field", fieldErrors.mobile && "border-danger/50")}
              placeholder="Mobile Number"
            />
            <FieldError message={fieldErrors.mobile} />
          </div>
          <PasswordField
            name="password"
            label="Password"
            placeholder="Password"
            value={passwordValue}
            onChange={setPasswordValue}
            error={fieldErrors.password}
          />
          <PasswordField
            name="confirmPassword"
            label="Confirm password"
            placeholder="Confirm password"
            autoComplete="new-password"
            value={confirmValue}
            onChange={setConfirmValue}
            error={fieldErrors.confirmPassword}
          />
          <div>
            <label className="label-field">Town / City *</label>
            <input
              name="townCity"
              className={cn("input-field", fieldErrors.townCity && "border-danger/50")}
              placeholder="Town/city"
            />
            <FieldError message={fieldErrors.townCity} />
          </div>

          <div>
            <ChipMultiSelect
              label="Skills"
              hint="Tap to select one or more"
              options={tax?.skills || []}
              value={skillIds}
              onChange={(ids) => {
                setSkillIds(ids);
                setFieldErrors((prev) => ({ ...prev, skills: "" }));
              }}
              required
            />
            <FieldError message={fieldErrors.skills} />
          </div>
          <div>
            <ChipMultiSelect
              label="Technologies"
              hint="Tools and platforms you use"
              options={tax?.technologies || []}
              value={technologyIds}
              onChange={(ids) => {
                setTechnologyIds(ids);
                setFieldErrors((prev) => ({ ...prev, technologies: "" }));
              }}
              required
            />
            <FieldError message={fieldErrors.technologies} />
          </div>

          {role === "mentor" && (
            <>
              <div>
                <label className="label-field">Company worked *</label>
                <input
                  name="companyWorked"
                  className={cn(
                    "input-field",
                    fieldErrors.companyWorked && "border-danger/50",
                  )}
                  placeholder="Company"
                />
                <FieldError message={fieldErrors.companyWorked} />
              </div>
              <div>
                <label className="label-field">Availability *</label>
                <input
                  name="availability"
                  className={cn(
                    "input-field",
                    fieldErrors.availability && "border-danger/50",
                  )}
                  placeholder="e.g. 8am – 5pm"
                />
                <FieldError message={fieldErrors.availability} />
              </div>
              <ChipMultiSelect
                label="Industries"
                hint="Where you’ve worked"
                options={tax?.industries || []}
                value={industryIds}
                onChange={setIndustryIds}
                required
              />
              {fieldErrors.industries ? (
                <FieldError message={fieldErrors.industries} />
              ) : null}
              <ChipMultiSelect
                label="Certifications"
                hint="Select all that apply"
                options={tax?.certifications || []}
                value={certificationIds}
                onChange={setCertificationIds}
                required
              />
              {fieldErrors.certifications ? (
                <FieldError message={fieldErrors.certifications} />
              ) : null}
              <div>
                <label className="label-field">Years of experience *</label>
                <input
                  name="yearsExperience"
                  type="number"
                  min={0}
                  className={cn(
                    "input-field",
                    fieldErrors.yearsExperience && "border-danger/50",
                  )}
                  placeholder="Years"
                />
                <FieldError message={fieldErrors.yearsExperience} />
              </div>
              <div>
                <label className="label-field">Hourly rate *</label>
                <input
                  name="hourlyRate"
                  type="number"
                  min={1}
                  step="0.01"
                  className={cn(
                    "input-field",
                    fieldErrors.hourlyRate && "border-danger/50",
                  )}
                  placeholder="Rate"
                />
                <FieldError message={fieldErrors.hourlyRate} />
              </div>
            </>
          )}

          <div>
            <label className="label-field">
              Zip / Postal Code{role === "mentee" ? " *" : ""}
            </label>
            <input
              name="postalCode"
              className={cn(
                "input-field",
                fieldErrors.postalCode && "border-danger/50",
              )}
              placeholder="Postal code"
            />
            <FieldError message={fieldErrors.postalCode} />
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
        <Button
          type="submit"
          loading={loading}
          loadingText="Sending code…"
          className="mt-6 w-full sm:w-auto"
        >
          Continue
        </Button>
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
    <div data-wide-auth>
      <Suspense>
        <RegisterInner />
      </Suspense>
    </div>
  );
}
