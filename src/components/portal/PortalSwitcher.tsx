"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { ArrowLeftRight, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function PortalSwitcher({
  current,
  className,
  compact = false,
  variant = "menu",
}: {
  current: "mentor" | "mentee";
  className?: string;
  compact?: boolean;
  variant?: "menu" | "primary";
}) {
  const { data, update } = useSession();
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const hasMentor = Boolean(data?.user?.hasMentor);
  // Mentor desks always include a mentee desk (created on signup / first visit).
  // JWT may lag until the first switch, so don't require session.hasMentee here.
  const canSwitch =
    current === "mentor" || (current === "mentee" && hasMentor);

  if (!canSwitch) return null;

  const target = current === "mentor" ? "mentee" : "mentor";
  const label =
    current === "mentor" ? "Open mentee desk" : "Open mentor desk";

  async function onSwitch() {
    setLoading(true);
    try {
      await update({ activePortal: target });
      toast.success(
        target === "mentor" ? "Mentor desk" : "Mentee desk",
        "Switched workspace.",
      );
      router.push(target === "mentor" ? "/mentor" : "/mentee");
      router.refresh();
    } catch {
      toast.error("Couldn’t switch workspace");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={() => void onSwitch()}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition disabled:opacity-55",
        variant === "primary"
          ? "justify-center bg-navy py-2.5 font-semibold text-white hover:bg-navy-deep"
          : "text-ink-soft hover:bg-[#f4f6f8] hover:text-navy",
        compact && "justify-center",
        className,
      )}
      style={variant === "primary" ? { color: "#ffffff" } : undefined}
    >
      {loading ? (
        <Loader2
          size={14}
          className="animate-spin"
          color={variant === "primary" ? "#ffffff" : undefined}
        />
      ) : (
        <ArrowLeftRight
          size={14}
          color={variant === "primary" ? "#ffffff" : undefined}
        />
      )}
      <span style={variant === "primary" ? { color: "#ffffff" } : undefined}>
        {compact
          ? loading
            ? "Switching…"
            : "Switch desk"
          : loading
            ? "Switching…"
            : label}
      </span>
    </button>
  );
}
