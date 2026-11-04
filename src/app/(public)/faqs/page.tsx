const faqs = [
  {
    q: "How does the free trial work?",
    a: "New mentees get a 7-day Freemium trial. Unless cancelled, it auto-renews to the Medium plan.",
  },
  {
    q: "How do sessions happen?",
    a: "Sessions are scheduled with mentors and run over Zoom — interview practice, project demos, assessments, and coaching.",
  },
  {
    q: "Can I become a mentor?",
    a: "Yes. Register as a mentor with your skills, certifications, and hourly rate. An admin reviews and approves profiles before they go public.",
  },
  {
    q: "What currencies are supported?",
    a: "Profiles and pricing support GBP, USD, and EUR.",
  },
];

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8">
      <h1 className="font-display text-4xl text-navy">FAQs</h1>
      <div className="mt-10 space-y-4">
        {faqs.map((faq) => (
          <details
            key={faq.q}
            className="rounded-2xl border border-line bg-white p-5 open:shadow-[var(--shadow)]"
          >
            <summary className="cursor-pointer list-none font-semibold text-navy">
              {faq.q}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{faq.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
