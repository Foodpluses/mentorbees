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

    const isFirstSignIn =
      params.get("registered") === "1" || params.get("invited") === "1";
    toast.success(isFirstSignIn ? "Welcome to Mentorbees" : "Welcome back");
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
      <div className="border-b border-[#ece9e3] bg-[#faf9f7] px-5 py-4 text-center sm:px-6">
        <div className="mx-auto mb-2.5 max-w-[140px]">
          <SignInScene />
        </div>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-honey-deep">
          Welcome back
        </p>
        <h1 className="mt-0.5 font-display text-[1.75rem] leading-tight text-navy">
          Sign in
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-soft">
          Your next session is one login away.
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="px-5 py-5 sm:px-7 sm:py-6"
      >
        <div className="grid gap-3.5">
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
        <label className="mt-3.5 flex items-center gap-2 text-[13px] text-ink-soft">
          <input type="checkbox" defaultChecked className="accent-navy" />
          Keep me signed in
        </label>
        {registered && !error ? (
          <p className="mt-2.5 text-[13px] text-success">
            Account created. Please sign in.
          </p>
        ) : null}
        {error ? <p className="mt-2.5 text-[13px] text-danger">{error}</p> : null}
        <Button
          type="submit"
          loading={loading}
          loadingText="Signing in…"
          className="mt-4"
          fullWidth
        >
          Log in
        </Button>
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#ece9e3] pt-3.5 text-[13px] text-ink-soft">
          <Link
            href="/forgot-password"
            className="font-medium text-ink-soft transition hover:text-navy hover:underline"
          >
            Forgot password?
          </Link>
          <Link
            href="/register"
            className="font-semibold text-navy transition hover:underline"
          >
            Create an account
          </Link>
        </div>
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
