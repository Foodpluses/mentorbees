import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MentorDirectoryClient } from "@/components/mentors/MentorDirectoryClient";
import { PageHeader, StatusPill } from "@/components/ui/Surface";
import { auth } from "@/lib/auth";
import { listMentorCardsForDirectory } from "@/lib/mentors/directory";

export const dynamic = "force-dynamic";

export default async function MenteeMentorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const q = (sp.q || "").trim();
  const savedOnly = sp.saved === "1" || sp.saved === "true";
  const { mentors, hasViewerProfile } = await listMentorCardsForDirectory(
    session?.user?.id,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Vetted Network"
        title={savedOnly ? "Saved mentors" : "Find your mentor"}
        subline={
          savedOnly
            ? "Your shortlist — open a profile to hire, or message them directly from the card."
            : "Filter by skill, industry, rate, experience, and rating — then hire or chat from the card."
        }
        actions={
          <div className="flex items-center gap-2">
            {hasViewerProfile ? (
              <StatusPill tone="success">Skill matching active</StatusPill>
            ) : null}
            {savedOnly ? (
              <Link href="/mentee/mentors" className="btn-secondary">
                Browse all
                <ArrowUpRight size={13.5} />
              </Link>
            ) : (
              <Link href="/mentee/posts/new" className="btn-secondary">
                Post a request
                <ArrowUpRight size={13.5} />
              </Link>
            )}
          </div>
        }
      />

      <MentorDirectoryClient
        mentors={mentors}
        initialQuery={q}
        initialSavedOnly={savedOnly}
        showMatchSort={hasViewerProfile}
        canMessage={Boolean(session?.user)}
      />
    </div>
  );
}
