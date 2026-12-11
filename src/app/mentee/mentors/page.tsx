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
  const { mentors, hasViewerProfile } = await listMentorCardsForDirectory(
    session?.user?.id,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Vetted Network"
        title="Find your mentor"
        subline="Filter by specialty, skill match, open slots, and verified ratings — then book directly from their profile."
        actions={
          <div className="flex items-center gap-2">
            {hasViewerProfile ? (
              <StatusPill tone="success">Skill matching active</StatusPill>
            ) : null}
            <Link href="/mentee/posts/new" className="btn-secondary">
              Post a request
              <ArrowUpRight size={13.5} />
            </Link>
          </div>
        }
      />

      <MentorDirectoryClient
        mentors={mentors}
        initialQuery={q}
        showMatchSort={hasViewerProfile}
      />
    </div>
  );
}
