import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MentorDirectoryClient } from "@/components/mentors/MentorDirectoryClient";
import { StatusPill } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { listMentorCardsForDirectory } from "@/lib/mentors/directory";

export const dynamic = "force-dynamic";

export default async function MentorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const query = (sp.q || "").trim();
  const { mentors, hasViewerProfile } = await listMentorCardsForDirectory(
    session?.user?.id,
  );

  return (
    <div className="min-h-screen bg-[#faf9f7] pb-20">
      <section className="border-b border-[#e8e5df] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <StatusPill tone="warn">Vetted Mentor Directory</StatusPill>
              <h1 className="mt-3 font-display text-4xl leading-[1.06] tracking-[-0.03em] text-navy md:text-5xl">
                Browse mentors
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                Work 1-on-1 with senior practitioners across engineering, cloud,
                data, product, and leadership. Filter by specialty, open
                availability, or rating.
              </p>
            </div>
            {!session?.user ? (
              <Link
                href="/register?role=mentee"
                className="btn-honey shrink-0 self-start md:self-auto"
              >
                Start 7-day free trial
                <ArrowRight size={14} />
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <MentorDirectoryClient
          mentors={mentors}
          initialQuery={query}
          showMatchSort={hasViewerProfile}
          canMessage={Boolean(session?.user)}
        />
      </section>
    </div>
  );
}
