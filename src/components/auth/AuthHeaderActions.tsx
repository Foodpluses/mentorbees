"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, LogIn, UserPlus } from "lucide-react";

export function AuthHeaderActions() {
  const pathname = usePathname() || "";
  const isLogin = pathname.startsWith("/login");

  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
      {isLogin ? (
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141c2c] px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#0b111d]"
          style={{ color: "#ffffff" }}
        >
          <UserPlus size={13.5} />
          Sign up
        </Link>
      ) : (
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-ink-soft transition hover:bg-[#f2f0ec] hover:text-navy"
        >
          <LogIn size={13.5} className="text-muted" />
          Sign in
        </Link>
      )}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e1db] bg-white/90 px-3.5 py-1.5 text-[12.5px] font-semibold text-navy transition hover:border-navy/25 hover:bg-white"
      >
        <ArrowLeft size={13} className="text-muted" />
        <span className="sm:hidden">Home</span>
        <span className="hidden sm:inline">Back to site</span>
      </Link>
    </div>
  );
}
