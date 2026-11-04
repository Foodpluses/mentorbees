"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError("Invalid email or password.");
      return;
    }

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
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-honey-deep">
          Welcome back
        </p>
        <h1 className="mt-1 font-display text-[1.75rem] text-navy sm:text-3xl">Sign in</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Your next session is one login away.
        </p>
      </div>
      <form onSubmit={onSubmit} className="px-4 py-6 sm:px-6 sm:py-8 md:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="Email"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Password"
              className="input-field"
            />
          </div>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" defaultChecked className="accent-navy" />
          Keep me signed in
        </label>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary mt-6 w-full sm:w-auto">
          {loading ? "Signing in…" : "Log in"}
        </button>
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
