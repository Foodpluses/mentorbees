import Link from "next/link";

const stories = [
  {
    name: "Amara K",
    role: "Junior QA Engineer",
    quote:
      "The weekly interview Q & A sessions made the difference. I walked into my first panel feeling prepared, not panicked.",
  },
  {
    name: "James T",
    role: "Career switcher → Automation Tester",
    quote:
      "Live project demos showed me what a real day looks like. That clarity helped me pick the right skills to focus on.",
  },
  {
    name: "Priya S",
    role: "Test Analyst",
    quote:
      "Pre-interview assessment prep saved me hours. Having a mentor walk through answers made everything click.",
  },
];

export default function SuccessStoriesPage() {
  return (
    <div className="bg-white pb-20">
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            Success Stories
          </h1>
          <p className="mt-3 max-w-2xl text-ink-soft">
            Mentees who used Mentorbees to prepare for interviews, land roles,
            and grow on the job.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 pt-12 md:grid-cols-3 md:px-8">
        {stories.map((story) => (
          <article
            key={story.name}
            className="card-quiet rounded-[1.5rem] p-6"
          >
            <p className="text-sm leading-relaxed text-ink-soft">
              “{story.quote}”
            </p>
            <p className="mt-5 font-medium text-navy">{story.name}</p>
            <p className="text-sm text-muted">{story.role}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-14 md:px-8">
        <div className="rounded-[1.5rem] bg-navy px-8 py-10 text-white">
          <h2 className="font-display text-3xl">Ready to write yours?</h2>
          <p className="mt-2 text-white/70">
            Start free and connect with a mentor who enjoys helping people grow.
          </p>
          <Link href="/register?role=mentee" className="btn-honey mt-6 inline-flex">
            Start free
          </Link>
        </div>
      </section>
    </div>
  );
}
