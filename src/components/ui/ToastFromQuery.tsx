"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/components/ui/toast";

const messages: Record<string, { title: string; description?: string; tone: "success" | "info" }> = {
  sent: { title: "Message sent", description: "Delivered in your Mentorbees chat.", tone: "success" },
  upgraded: { title: "Plan updated", description: "Your membership is ready.", tone: "success" },
  registered: { title: "Account created", description: "Please sign in to continue.", tone: "success" },
  cancelled: { title: "Checkout cancelled", description: "Your current plan is unchanged.", tone: "info" },
  booked: { title: "Session requested", description: "Your mentor will confirm the time.", tone: "success" },
  reviewed: { title: "Thanks for the review", description: "Your feedback helps other mentees.", tone: "success" },
  interested: { title: "Interest sent", description: "A chat was opened with the mentee.", tone: "success" },
  updated: { title: "Updated", description: "Changes are live.", tone: "success" },
  created: { title: "Created", description: "New item is ready.", tone: "success" },
  deleted: { title: "Deleted", description: "Item removed.", tone: "info" },
  section: {
    title: "Section saved",
    description: "Landing and features copy updated.",
    tone: "success",
  },
};

/** Shows a subtle toast from common success query flags, then cleans the URL. */
export function ToastFromQuery({ flags }: { flags: string[] }) {
  const toast = useToast();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    for (const flag of flags) {
      if (params.get(flag) !== "1") continue;
      const msg = messages[flag];
      if (!msg) continue;
      shown.current = true;
      if (msg.tone === "success") toast.success(msg.title, msg.description);
      else toast.info(msg.title, msg.description);
      const next = new URLSearchParams(params.toString());
      next.delete(flag);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      break;
    }
  }, [flags, params, pathname, router, toast]);

  return null;
}
