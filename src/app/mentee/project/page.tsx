import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Layers,
  Mic,
  ShieldAlert,
  Award,
  Users,
} from "lucide-react";
import { PageHeader, Panel, StatusPill, Tray } from "@/components/ui/Surface";

const acts = [
  {
    step: "01",
    duration: "3 min",
    title: "Frame the problem",
    subtitle: "Context, constraints & measurable outcome",
    icon: Layers,
    body: "Open with the exact user pain, team constraints, and the business or technical metric you moved — before showing a single line of code or slide.",
    checklist: [
      "State the baseline problem in two crisp sentences",
      "Call out the hardest trade-off or constraint upfront",
      "Anchor success to a real number or observable user shift",
    ],
  },
  {
    step: "02",
    duration: "8 min",
    title: "Show the live path",
    subtitle: "Architecture, decisions & real execution",
    icon: FolderKanban,
    body: "Walk through your architecture, test strategy, or delivery flow using one concrete end-to-end journey instead of skimming ten shallow screens.",
    checklist: [
      "Demo the primary happy path live in under 4 minutes",
      "Zoom into one non-obvious engineering or product decision",
      "Show how you verified quality (tests, telemetry, or QA)",
    ],
  },
  {
    step: "03",
    duration: "4 min",
    title: "Handle the curveball",
    subtitle: "Recovery, Q&A & senior composure",
    icon: ShieldAlert,
    body: "Practise recovering when an environment lags or an interviewer challenges your design — calm narration and honest trade-offs beat perfection.",
    checklist: [
      "Keep a fallback recording or static snapshot one click away",
      "Answer pushback with trade-offs rather than defensiveness",
      "Close with what you would build next given two more weeks",
    ],
  },
];

const rubric = [
  {
    label: "Narrative clarity",
    detail: "A non-team listener understands why the work mattered within 60 seconds.",
  },
  {
    label: "Evidence over slides",
    detail: "Working product, clean repo/PR diff, or test run shown live.",
  },
  {
    label: "Decision ownership",
    detail: "Clear distinction between what you owned vs. what the wider team did.",
  },
  {
    label: "Time discipline",
    detail: "15-minute run fits cleanly with 5 minutes reserved for live Q&A.",
  },
];

export default function MenteeProjectPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mentee Workspace · Projects"
        title="Project Demo Studio"
        subline="Structure live project walkthroughs that prove senior delivery thinking — not just slide decks."
        actions={
          <>
            <Link href="/mentee/mentors" className="btn-secondary">
              <Users size={14} />
              Find a demo mentor
            </Link>
            <Link
              href="/mentee/posts/new"
              className="btn-primary"
              style={{ color: "#ffffff" }}
            >
              Post a project ask
              <ArrowUpRight size={14} />
            </Link>
          </>
        }
      />

      {/* Signature dark hero inside warm tray */}
      <Tray
        delay={40}
        footer={
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center text-[12px]">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={12.5} className="text-muted" />
              <span className="text-muted">Recommended pacing</span>
              <span className="font-semibold text-navy tabular-nums">15 min + 5 min Q&A</span>
            </span>
            <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <Mic size={12.5} className="text-muted" />
              <span className="text-muted">Best results</span>
              <span className="font-semibold text-navy">2 timed dry runs with a mentor</span>
            </span>
          </div>
        }
      >
        <div className="mb-hero-card px-6 py-7 sm:px-8 sm:py-8">
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-white/85">
                <Award size={11.5} className="text-honey" />
                LIVE WALKTHROUGH PLAYBOOK
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] leading-[1.12] tracking-[-0.025em] text-white sm:text-[2.1rem]">
                Turn one real project into your strongest interview proof.
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                Hiring panels rarely remember bullet lists. They remember a calm,
                structured live demo that surfaces your judgement under constraints.
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2 sm:gap-2.5 lg:w-[320px]">
              {[
                { k: "01", label: "Problem", time: "3m" },
                { k: "02", label: "Live Path", time: "8m" },
                { k: "03", label: "Q&A Prep", time: "4m" },
              ].map((slot) => (
                <div
                  key={slot.k}
                  className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-3 text-center backdrop-blur-sm"
                >
                  <p className="text-[10px] font-semibold tracking-[0.12em] text-honey">
                    ACT {slot.k}
                  </p>
                  <p className="mt-1 font-display text-2xl leading-none text-white tabular-nums">
                    {slot.time}
                  </p>
                  <p className="mt-1 text-[11px] text-white/65">{slot.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Tray>

      {/* 3-Act Demo Blueprint */}
      <div className="mb-in grid gap-4 lg:grid-cols-3" style={{ ["--mb-delay" as string]: "90ms" }}>
        {acts.map((act) => {
          const Icon = act.icon;
          return (
            <div key={act.step} className="mb-tray flex flex-col">
              <div className="flex items-center justify-between px-3.5 pt-2 pb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  <span className="tabular-nums text-navy">{act.step}</span>
                  · {act.subtitle.split("&")[0].trim()}
                </span>
                <StatusPill tone="warn">{act.duration}</StatusPill>
              </div>
              <article className="mb-card flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f2f0ec] text-navy">
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-navy">
                    {act.title}
                  </h3>
                </div>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                  {act.body}
                </p>
                <ul className="mt-4 space-y-2 border-t border-[#ece9e3] pt-3.5">
                  {act.checklist.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-[12.5px] leading-snug text-ink-soft"
                    >
                      <CheckCircle2
                        size={14}
                        className="mt-0.5 shrink-0 text-success"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          );
        })}
      </div>

      {/* Bottom split: Pre-Demo Rubric + Rehearsal Desk */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Pre-demo readiness rubric"
          caption="Check these four signals before booking your mock panel."
          delay={140}
        >
          <div className="divide-y divide-[#ece9e3]">
            {rubric.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3 px-4 py-3.5 transition hover:bg-[#faf9f7]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e6f4ed] text-success">
                  <CheckCircle2 size={12} strokeWidth={2.5} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-navy">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-ink-soft">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Book a live rehearsal"
          caption="Get candid timing and Q&A feedback from a mentor."
          footerLabel="View your meetings"
          footerHref="/mentee/meetings"
          delay={180}
        >
          <div className="flex h-full flex-col justify-between p-5">
            <div>
              <StatusPill tone="success">Mentor-led feedback</StatusPill>
              <h3 className="mt-3 font-display text-[1.45rem] leading-tight text-navy">
                Need a dry run before the real panel?
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                Share your repo link, architecture diagram, or slide outline as a
                project ask — or book a mentor who specialises in live technical
                and product demos.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/mentee/posts/new"
                className="btn-primary text-[12.5px]"
                style={{ color: "#ffffff" }}
              >
                Post a project ask
              </Link>
              <Link
                href="/mentee/mentors"
                className="btn-secondary text-[12.5px]"
              >
                Browse mentors
              </Link>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
