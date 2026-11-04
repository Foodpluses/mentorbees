import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[#fafbfc]">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-5 md:px-8 md:py-3">
          <Logo compact />
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="text-[13px] font-medium text-ink-soft sm:text-sm"
            >
              Login
            </Link>
            <Link
              href="/"
              className="rounded-full border border-line px-3 py-1.5 text-[13px] font-medium text-navy transition hover:bg-[#f7f8fa] sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <span className="sm:hidden">Home</span>
              <span className="hidden sm:inline">Back to site</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl justify-center px-3 py-6 sm:px-5 sm:py-10 md:px-8 md:py-14">
        <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-soft)] sm:rounded-[1.5rem]">
          {children}
        </div>
      </main>
    </div>
  );
}
