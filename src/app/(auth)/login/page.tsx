"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { SignInScene } from "@/components/illustrations/AuthScenes";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { useToast } from "@/components/ui/toast";
import {
  collectErrors,
  email as emailRule,
  firstError,
  password as passwordRule,
  type FieldErrors,
} from "@/lib/form-validation";
import { cn } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const registered = params.get("registered") === "1";
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (registered) {
      toast.success("Account created", "Please sign in to continue.");
    }
  }, [registered, toast]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const emailValue = String(form.get("email") || "");
    const passwordValue = String(form.get("password") || "");

    const nextErrors = collectErrors([
      ["email", emailRule(emailValue)],
      ["password", passwordRule(passwordValue, 6)],
    ]);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setLoading(false);
      setError(firstError(nextErrors));
      toast.error("Check the highlighted fields");
      return;
    }

    const result = await signIn("credentials", {
      email: emailValue,
      password: passwordValue,
      redirect: false,
    });

    if (result?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      toast.error("Sign-in failed", "Invalid email or password.");
      return;
    }

    toast.success("Welcome back");
    const next = params.get("next");
    if (next) {
      router.push(next);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <>
      <div className="border-b border-line bg-[#fafbfc] px-4 py-4 sm:px-6 sm:py-5 md:px-8">
        <div className="mx-auto mb-4 max-w-[220px] sm:max-w-[260px]">
          <SignInScene />
        </div>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
          Welcome back
        </p>
        <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">Sign in</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Your next session is one login away.
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
        <div className="grid gap-4">
          <div>
            <label className="label-field" htmlFor="email">
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              className={cn(
                "input-field",
                fieldErrors.email && "border-danger/50",
              )}
            />
            {fieldErrors.email ? (
              <p className="mt-1.5 text-[12px] text-danger">{fieldErrors.email}</p>
            ) : null}
          </div>
          <PasswordField
            id="password"
            name="password"
            label="Password"
            placeholder="Password"
            autoComplete="current-password"
            minLength={6}
            error={fieldErrors.password}
          />
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" defaultChecked className="accent-navy" />
          Keep me signed in
        </label>
        {registered && !error ? (
          <p className="mt-3 text-sm text-success">
            Account created. Please sign in.
          </p>
        ) : null}
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <Button
          type="submit"
          loading={loading}
          loadingText="Signing in…"
          className="mt-6"
          fullWidth
        >
          Log in
        </Button>
        <p className="mt-6 text-sm text-ink-soft">
          <Link href="/forgot-password" className="font-medium text-navy">
            Forgot password?
          </Link>
          {" · "}
          <Link href="/register" className="font-medium text-navy">
            Sign up
          </Link>
        </p>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
