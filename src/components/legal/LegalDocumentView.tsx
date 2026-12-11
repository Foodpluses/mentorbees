import Link from "next/link";
import { ArrowRight, FileText, Mail, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type LegalDocumentViewProps = {
  kind: "terms" | "privacy";
  title: string;
  effectiveDate?: string;
  body: string;
};

function renderBlocks(body: string) {
  return body
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("## ")) {
        return (
          <h2
            key={idx}
            className="pt-4 font-display text-[1.45rem] leading-snug text-navy first:pt-0"
          >
            {block.replace(/^##\s+/, "")}
          </h2>
        );
      }
      return (
        <p
          key={idx}
          className="whitespace-pre-line text-[15px] leading-[1.75] text-ink-soft"
        >
          {block}
        </p>
      );
    });
}

export function LegalDocumentView({
  kind,
  title,
  effectiveDate,
  body,
}: LegalDocumentViewProps) {
  const Icon = kind === "terms" ? FileText : ShieldCheck;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      <div className="space-y-6">
        {/* Hero tray */}
        <div className="mb-tray p-2">
          <div className="mb-hero-card px-6 py-8 sm:px-9 sm:py-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                  <Icon size={12.5} />
                  Mentorbees Legal
                </p>
                <h1 className="mt-2 font-display text-[2.25rem] leading-[1.08] text-white sm:text-[2.75rem]">
                  {title}
                </h1>
                {effectiveDate ? (
                  <p className="mt-2.5 text-[13px] text-white/70">
                    {effectiveDate}
                  </p>
                ) : null}
              </div>

              {/* Switcher between Terms & Privacy */}
              <div className="inline-flex shrink-0 self-start rounded-full border border-white/15 bg-white/[0.07] p-1 backdrop-blur-sm sm:self-auto">
                <Link
                  href="/terms"
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition",
                    kind === "terms"
                      ? "bg-white text-navy shadow-sm"
                      : "text-white/75 hover:text-white",
                  )}
                >
                  Terms
                </Link>
                <Link
                  href="/privacy"
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition",
                    kind === "privacy"
                      ? "bg-white text-navy shadow-sm"
                      : "text-white/75 hover:text-white",
                  )}
                >
                  Privacy
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Document body tray */}
        <div className="mb-tray p-2">
          <article className="mb-card px-6 py-8 sm:px-10 sm:py-10">
            <div className="space-y-4">{renderBlocks(body)}</div>

            <div className="mt-10 flex flex-col gap-4 border-t border-[#ece9e3] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#f4f2ee] text-navy">
                  <Mail size={14} />
                </span>
                <span>
                  Questions? Contact{" "}
                  <a
                    href="mailto:admin@mentorbees.com"
                    className="font-semibold text-navy underline decoration-navy/30 underline-offset-2 hover:decoration-navy"
                  >
                    admin@mentorbees.com
                  </a>
                </span>
              </div>
              <Link
                href="/register"
                className="btn-secondary !h-9 !px-4 text-[12.5px]"
              >
                Create an account
                <ArrowRight size={13} />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
