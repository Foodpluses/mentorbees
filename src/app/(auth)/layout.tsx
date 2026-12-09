import Image from "next/image";
import { AuthHeaderActions } from "@/components/auth/AuthHeaderActions";
import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#f4f2ee]">
      {/* Visible, high-craft faded hero backdrop shared across Login & Sign up */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        <Image
          src="/brand/photos/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-[1.02] object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(250,249,247,0.52) 0%, rgba(250,249,247,0.68) 55%, rgba(244,242,238,0.82) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 45% at 85% 15%, rgba(212,160,23,0.16), transparent 65%), radial-gradient(45% 45% at 15% 85%, rgba(20,28,44,0.14), transparent 65%)",
          }}
        />
      </div>

      <header className="sticky top-0 z-40 shrink-0 border-b border-[#e8e5df]/80 bg-[#faf9f7]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-5 md:px-8">
          <Logo compact className="[&_img]:!h-9 sm:[&_img]:!h-10" />
          <AuthHeaderActions />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-3 py-4 sm:px-5 sm:py-6">
        <div className="mb-tray w-full max-w-[480px] bg-[#f2f0ec]/85 shadow-[0_24px_60px_-15px_rgba(12,18,30,0.22)] backdrop-blur-md has-[[data-wide-auth]]:max-w-3xl">
          <div className="mb-card overflow-hidden">{children}</div>
        </div>
      </main>
    </div>
  );
}
