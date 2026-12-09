"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  UserPlus,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const roles = [
  { value: "MENTEE", label: "Mentee", hint: "Learns & books sessions" },
  { value: "MENTOR", label: "Mentor", hint: "Coaches & earns payouts" },
  { value: "ADMIN", label: "Admin", hint: "Full ops console access" },
] as const;

type InviteResult = {
  inviteUrl: string;
  emailSent: boolean;
  emailError: string | null;
  email: string;
};

export function InviteUserButton({
  label = "Invite user",
  variant = "primary",
}: {
  label?: string;
  variant?: "primary" | "secondary";
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<"MENTEE" | "MENTOR" | "ADMIN">("MENTEE");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InviteResult | null>(null);
  const [copied, setCopied] = useState(false);

  const resetAndClose = () => {
    setOpen(false);
    setError(null);
    setResult(null);
    setCopied(false);
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: fd.get("firstName"),
          lastName: fd.get("lastName"),
          email: fd.get("email"),
          role,
          townCity: fd.get("townCity"),
          country: fd.get("country"),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        inviteUrl?: string;
        emailSent?: boolean;
        emailError?: string | null;
        error?: string;
        user?: { email: string };
      };
      if (!res.ok || !data.ok || !data.inviteUrl) {
        setError(data.error || "Could not send invitation.");
        setBusy(false);
        return;
      }

      setResult({
        inviteUrl: data.inviteUrl,
        emailSent: Boolean(data.emailSent),
        emailError: data.emailError || null,
        email: data.user?.email || String(fd.get("email") || ""),
      });
      toast.success(
        data.emailSent ? "Invitation emailed" : "Invite link created",
        data.user?.email,
      );
      router.refresh();
    } catch {
      setError("Network error while creating invitation.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!result?.inviteUrl) return;
    try {
      await navigator.clipboard.writeText(result.inviteUrl);
      setCopied(true);
      toast.success("Invite link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          variant === "primary"
            ? "btn-primary text-[12.5px]"
            : "btn-secondary text-[12.5px]",
        )}
        style={variant === "primary" ? { color: "#ffffff" } : undefined}
      >
        <UserPlus size={14} />
        {label}
      </button>

      <Modal
        open={open}
        onClose={() => !busy && resetAndClose()}
        coverImage="/brand/modal-invite.svg"
        coverBadge={result ? "Invitation active" : "Team & Member Invite"}
        title={result ? "Invitation ready" : "Invite a user"}
        subline={
          result
            ? "Share or verify the link below so they can set their own password."
            : "They’ll receive a 7-day link to set their password and join Mentorbees."
        }
        icon={result ? CheckCircle2 : UserPlus}
        size="md"
        footer={
          result ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setError(null);
                }}
                className="btn-secondary !py-2 text-[12.5px]"
              >
                Invite another
              </button>
              <button
                type="button"
                onClick={resetAndClose}
                className="btn-primary !py-2 text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                Done
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={resetAndClose}
                className="btn-secondary !py-2 text-[12.5px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                form="invite-user-form"
                className="btn-primary !py-2 text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                {busy ? (
                  <>
                    <Loader2 size={13.5} className="animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Mail size={13.5} />
                    Send invite
                  </>
                )}
              </button>
            </>
          )
        }
      >
        {result ? (
          <div className="space-y-4">
            <div
              className={cn(
                "rounded-xl border px-3.5 py-3 text-[13px]",
                result.emailSent
                  ? "border-success/20 bg-[#e6f4ed] text-[#17593c]"
                  : "border-[#e4e1db] bg-[#faf9f7] text-ink-soft",
              )}
            >
              {result.emailSent ? (
                <p>
                  An invitation email with a set-password link was sent to{" "}
                  <strong className="font-semibold">{result.email}</strong>.
                </p>
              ) : (
                <p>
                  Account created for{" "}
                  <strong className="font-semibold text-navy">
                    {result.email}
                  </strong>
                  . Email delivery wasn’t sent ({result.emailError || "SMTP off"})
                  — copy and share the direct link below.
                </p>
              )}
            </div>

            <div>
              <label className="label-field">Direct invite link (7-day expiry)</label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={result.inviteUrl}
                  className="input-field font-mono text-[12px]"
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="btn-secondary shrink-0 !rounded-xl !px-3.5 !py-2.5 text-[12px]"
                >
                  {copied ? <Check size={13.5} /> : <Copy size={13.5} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            id="invite-user-form"
            onSubmit={onSubmit}
            className="space-y-4"
          >
            <div>
              <p className="label-field">Role</p>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((item) => {
                  const active = role === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setRole(item.value)}
                      className={cn(
                        "rounded-xl border p-2.5 text-left transition",
                        active
                          ? "border-[#141c2c] bg-[#141c2c] text-white"
                          : "border-[#e4e1db] bg-[#faf9f7] text-navy hover:border-navy/25",
                      )}
                      style={active ? { color: "#ffffff" } : undefined}
                    >
                      <p className="text-[12.5px] font-semibold">{item.label}</p>
                      <p
                        className={cn(
                          "mt-0.5 text-[10.5px] leading-snug",
                          active ? "text-white/70" : "text-muted",
                        )}
                      >
                        {item.hint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label-field">First name</label>
                <input
                  name="firstName"
                  required
                  placeholder="Jane"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Last name</label>
                <input
                  name="lastName"
                  required
                  placeholder="Doe"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Email address</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="jane@company.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Town / City</label>
                <input
                  name="townCity"
                  placeholder="London"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Country</label>
                <input
                  name="country"
                  placeholder="United Kingdom"
                  className="input-field"
                />
              </div>
            </div>

            {error ? (
              <p className="text-[12.5px] font-medium text-danger">{error}</p>
            ) : null}
          </form>
        )}
      </Modal>
    </>
  );
}
