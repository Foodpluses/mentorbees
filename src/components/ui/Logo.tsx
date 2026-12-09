import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  compact = false,
  variant = "default",
}: {
  className?: string;
  href?: string;
  compact?: boolean;
  variant?: "default" | "light";
}) {
  const src = variant === "light" ? "/brand/logo-light.png" : "/brand/logo.png";

  return (
    <Link href={href} className={cn("inline-flex max-w-full items-center gap-3", className)}>
      <Image
        src={src}
        alt="Mentorbees"
        width={compact ? 180 : 220}
        height={compact ? 180 : 220}
        className={cn(
          "h-auto w-auto max-w-full object-contain",
          compact
            ? "h-11 w-auto sm:h-14 md:h-[4.5rem] lg:h-20"
            : "h-14 w-auto sm:h-16 md:h-20",
        )}
        priority
      />
      {!compact && <span className="sr-only">Mentorbees</span>}
    </Link>
  );
}
