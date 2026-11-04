import Link from "next/link";

const steps = [
  {
    title: "Create your account",
    body: "Join as a mentee for a free 7-day trial, or apply as a mentor with your skills, rate, and availability.",
  },
  {
    title: "Choose a plan & mentor",
    body: "Pick Freemium, Medium, Premium, or Optimum. Browse vetted mentors by skill, technology, and industry.",
  },
  {
    title: "Book sessions on Zoom",
    body: "Join interview Q&A, live project demos, assessment prep, and coaching sessions with experienced mentors.",
  },
  {
    title: "Apply with support",
    body: "Use application assist and company-specific interview banks to move from practice into real offers.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <section className="hero-wash border-b border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
          <h1 className="font-display text-4xl text-navy md:text-5xl">
            How it works
          </h1>
          <p className="mt-4 max-w-2xl text-ink-soft">
            A simple path from first login to interview-ready confidence.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-2 md:px-8">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="rounded-[1.5rem] border border-line bg-white p-7 shadow-[var(--shadow)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-honey-deep">
              Step {index + 1}
            </p>
            <h2 className="mt-3 font-display text-2xl text-navy">{step.title}</h2>
            <p className="mt-3 text-ink-soft leading-relaxed">{step.body}</p>
          </article>
        ))}
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
        <div className="rounded-[1.75rem] bg-navy px-8 py-10 text-cream">
          <h2 className="font-display text-3xl">Ready to get started?</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register?role=mentee" className="btn-honey">
              I need a mentor
            </Link>
            <Link href="/pricing" className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold">
              View pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
