"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

export function SubmitButton({
  children,
  loadingText = "Saving…",
  variant = "primary",
  className,
}: {
  children: React.ReactNode;
  loadingText?: string;
  variant?: "primary" | "secondary" | "honey" | "ghost" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      loading={pending}
      loadingText={loadingText}
      className={className}
    >
      {children}
    </Button>
  );
}
