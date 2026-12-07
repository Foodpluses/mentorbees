import Link from "next/link";

export default function MenteeMeetingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Meetings</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Mentor sessions are booked around interview Q&A, live project demos, and
          pre-interview task reviews.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            title: "Interview Q&A",
            body: "Practise company-style questions and sharpen your answers live.",
          },
          {
            title: "Project presentation",
            body: "Rehearse demos with feedback on clarity, structure, and recovery.",
          },
          {
            title: "Task review",
            body: "Walk through take-home assessments before you submit.",
          },
          {
            title: "On-the-job support",
            body: "Bring a workplace blocker and leave with a concrete next step.",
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
        <h2 className="text-lg font-semibold text-navy">Ready to book?</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Pick a mentor whose skills match your next interview, then message
          support if you need scheduling help.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/mentee/mentors"
            className="inline-flex h-10 items-center rounded-md bg-navy px-4 text-[13px] font-semibold text-white"
            style={{ color: "#ffffff" }}
          >
            Browse mentors
          </Link>
          <Link
            href="/mentee/messages"
            className="inline-flex h-10 items-center rounded-md border border-line px-4 text-[13px] font-semibold text-navy"
          >
            Message support
          </Link>
        </div>
      </div>
    </div>
  );
}
