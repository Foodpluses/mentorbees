"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { StatusPill } from "@/components/ui/Surface";
import { useToast } from "@/components/ui/toast";

type InvitedUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

function AcceptInviteInner() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const token = params.get("token") || "";

  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<InvitedUser | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoadError("Missing invitation token.");
      setChecking(false);
      return;
    }
    let active = true;
    fetch(`/api/auth/accept-invite?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          user?: InvitedUser;
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !data.user) {
          setLoadError(data.error || "This invite link is invalid or expired.");
        } else {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (active) setLoadError("Could not verify your invitation.");
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirmPassword") || "");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not set password.");
        setSubmitting(false);
        return;
      }

      toast.success("Password set", "Signing you in…");
      const signInRes = await signIn("credentials", {
        email: data.email || user?.email || "",
        password,
        redirect: false,
      });
      if (signInRes?.error) {
        router.push("/login?registered=1");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <Loader2 size={22} className="animate-spin text-navy" />
        <p className="text-[13.5px] text-ink-soft">Verifying your invitation…</p>
      </div>
    );
  }

  if (loadError || !user) {
    return (
      <div className="px-6 py-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-danger">
          Invitation unavailable
        </p>
        <h1 className="mt-1 font-display text-2xl text-navy">
          Link invalid or expired
        </h1>
        <p className="mt-2 text-[13.5px] text-ink-soft">
          {loadError || "Ask your Mentorbees admin to send a fresh invite."}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/login" className="btn-primary text-[12.5px]" style={{ color: "#ffffff" }}>
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="border-b border-[#ece9e3] bg-[#faf9f7] px-5 py-5 text-center sm:px-6">
        <span className="mx-auto mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#141c2c] text-white">
          <KeyRound size={17} />
        </span>
        <div className="flex justify-center">
          <StatusPill tone="success">
            <CheckCircle2 size={10} />
            Invited as {user.role.toLowerCase()}
          </StatusPill>
        </div>
        <h1 className="mt-2 font-display text-[1.75rem] leading-tight text-navy">
          Welcome, {user.firstName}
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-soft">
          Set a password for <span className="font-medium text-navy">{user.email}</span> to activate your account.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="px-5 py-5 sm:px-7 sm:py-6">
        <div className="grid gap-3.5">
          <PasswordField
            id="password"
            name="password"
            label="New password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
          />
          <PasswordField
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            minLength={8}
          />
        </div>

        {error ? (
          <p className="mt-3 text-[13px] font-medium text-danger">{error}</p>
        ) : null}

        <Button
          type="submit"
          loading={submitting}
          loadingText="Activating account…"
          className="mt-5"
          fullWidth
        >
          Set password &amp; continue
        </Button>
      </form>
    </>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInviteInner />
    </Suspense>
  );
}
