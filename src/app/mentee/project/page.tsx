import Link from "next/link";

export default function MenteeProjectPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Project</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Live project presentations help you show delivery thinking — not just
          slides.
        </p>
      </div>

      <div className="space-y-3">
        {[
          {
            title: "Frame the problem",
            body: "Open with the user pain, constraints, and the outcome you aimed for.",
          },
          {
            title: "Show the path",
            body: "Walk through architecture or test strategy with one concrete example.",
          },
          {
            title: "Handle the curveball",
            body: "Practise recovery when a demo fails — calm narration beats silence.",
          },
        ].map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-line bg-white p-5"
          >
            <h2 className="font-semibold text-navy">{item.title}</h2>
            <p className="mt-2 text-sm text-ink-soft">{item.body}</p>
          </article>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-white p-6">
        <h2 className="text-lg font-semibold text-navy">Need a rehearsal?</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Post a help request with your deck or repo notes, or book a mentor who
          specialises in demos.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/mentee/posts/new"
            className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Post a project ask
          </Link>
          <Link
            href="/mentee/mentors"
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
          >
            Find a mentor
          </Link>
        </div>
      </div>
    </div>
  );
}
