import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  Layers,
  Mail,
  MessageSquare,
  Award,
  UserCheck,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";
import { InviteUserButton } from "@/components/admin/InviteUserModal";
import {
  MetricTile,
  PageHeader,
  Panel,
  StatusPill,
  Tray,
} from "@/components/ui/Surface";

export const dynamic = "force-dynamic";

function roleBadge(role: string) {
  if (role === "ADMIN") return "admin-badge admin-badge-admin";
  if (role === "MENTOR") return "admin-badge admin-badge-mentor";
  return "admin-badge admin-badge-mentee";
}

export default async function AdminOverviewPage() {
  const [
    users,
    mentors,
    pendingMentors,
    mentees,
    subs,
    messages,
    posts,
    companies,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.mentorProfile.count(),
    prisma.mentorProfile.count({ where: { isApproved: false } }),
    prisma.menteeProfile.count(),
    prisma.subscription.count({
      where: { status: { in: ["ACTIVE", "TRIALING"] } },
    }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.jobPost.count({ where: { status: "OPEN" } }),
    prisma.company.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 7,
    }),
  ]);

  const quickOps = [
    {
      label: "Review mentors",
      detail:
        pendingMentors > 0
          ? `${pendingMentors} awaiting approval`
          : "All mentors reviewed",
      href: "/admin/mentors",
      icon: BookOpen,
      tone: pendingMentors > 0 ? ("warn" as const) : ("success" as const),
    },
    {
      label: "Manage plans & coupons",
      detail: "Pricing, discounts, and features",
      href: "/admin/plans",
      icon: Layers,
      tone: "neutral" as const,
    },
    {
      label: "Companies & Q&A bank",
      detail: `${companies} employers indexed`,
      href: "/admin/companies",
      icon: Building2,
      tone: "neutral" as const,
    },
    {
      label: "Email / SMTP settings",
      detail: "OTP delivery and onboarding alerts",
      href: "/admin/settings/email",
      icon: Mail,
      tone: "neutral" as const,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Operations Console"
        title="Overview"
        subline="Live platform metrics, pending approvals, and recent account activity."
        actions={
          <>
            <Link href="/admin/mentors" className="btn-secondary text-[12.5px]">
              Mentor queue
            </Link>
            <InviteUserButton label="Invite user" />
          </>
        }
      />

      {/* Executive dark pulse card inside warm tray */}
      <Tray
        delay={40}
        footer={
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-center text-[12px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Pending mentor approvals</span>
              <span className="font-semibold text-navy tabular-nums">
                {pendingMentors}
              </span>
              <Link
                href="/admin/mentors"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Review
              </Link>
            </span>
            <span className="hidden size-[3px] rounded-full bg-muted/50 sm:inline-block" aria-hidden />
            <span className="inline-flex items-center gap-1.5">
              <span className="text-muted">Unread inbox messages</span>
              <span className="font-semibold text-navy tabular-nums">
                {messages}
              </span>
              <Link
                href="/admin/messages"
                className="font-semibold text-navy/80 hover:text-navy hover:underline"
              >
                Open
              </Link>
            </span>
          </div>
        }
      >
        <div className="mb-hero-card px-6 py-6 sm:px-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-honey">
                <Award size={12} />
                Platform Pulse
              </p>
              <h2 className="mt-1.5 font-display text-[1.8rem] leading-tight text-white">
                {users} accounts · {subs} active{" "}
                {subs === 1 ? "subscription" : "subscriptions"}
              </h2>
              <p className="mt-1 text-[13px] text-white/70">
                {mentors} mentors and {mentees} mentees currently registered
                across Mentorbees.
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-3 gap-2 sm:w-[300px]">
              {[
                { label: "Mentors", value: mentors },
                { label: "Open Posts", value: posts },
                { label: "Companies", value: companies },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2.5 text-center backdrop-blur-sm"
                >
                  <p className="font-display text-2xl leading-none text-white tabular-nums">
                    {s.value}
                  </p>
                  <p className="mt-1 text-[10.5px] text-white/65">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Tray>

      {/* 6 Compact KPI tiles */}
      <div
        className="mb-in grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        style={{ ["--mb-delay" as string]: "80ms" }}
      >
        <MetricTile
          label="Total users"
          value={users}
          icon={Users}
          href="/admin/users"
        />
        <MetricTile
          label="Mentors"
          value={mentors}
          hint={pendingMentors > 0 ? `${pendingMentors} pending` : "All approved"}
          icon={BookOpen}
          href="/admin/mentors"
          accent={pendingMentors > 0 ? "honey" : "default"}
        />
        <MetricTile
          label="Mentees"
          value={mentees}
          icon={UserCheck}
          href="/admin/users?role=MENTEE"
        />
        <MetricTile
          label="Active subscriptions"
          value={subs}
          icon={CreditCard}
          href="/admin/subscriptions"
          accent="success"
        />
        <MetricTile
          label="Unread messages"
          value={messages}
          icon={MessageSquare}
          href="/admin/messages"
          accent={messages > 0 ? "honey" : "default"}
        />
        <MetricTile
          label="Open posts"
          value={posts}
          icon={Briefcase}
          href="/admin/posts"
        />
      </div>

      {/* Bottom split: Recent signups table + Quick operations */}
      <div className="grid gap-4 xl:grid-cols-[1.55fr_0.95fr]">
        <Panel
          title="Recent signups"
          caption="Newest accounts created across Mentorbees."
          footerLabel="View all users"
          footerHref="/admin/users"
          delay={130}
        >
          <div className="overflow-x-auto">
            <table className="admin-table min-w-[600px]">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2f0ec] text-[11px] font-semibold text-navy">
                          {initials(user.firstName, user.lastName)}
                        </span>
                        <span className="font-semibold text-navy">
                          {user.firstName} {user.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="text-ink-soft">{user.email}</td>
                    <td>
                      <span className={roleBadge(user.role)}>{user.role}</span>
                    </td>
                    <td className="text-ink-soft tabular-nums">
                      {user.createdAt.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Quick operations"
          caption="Jump straight to high-frequency console tasks."
          delay={170}
        >
          <div className="divide-y divide-[#ece9e3]">
            {quickOps.map((op) => {
              const Icon = op.icon;
              return (
                <Link
                  key={op.href}
                  href={op.href}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-[#faf9f7]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2f0ec] text-navy transition group-hover:bg-[#141c2c] group-hover:text-white">
                      <Icon size={14.5} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-navy">
                        {op.label}
                      </p>
                      <p className="truncate text-[12px] text-muted">
                        {op.detail}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {op.tone !== "neutral" ? (
                      <StatusPill tone={op.tone}>
                        {op.tone === "warn" ? "Action" : "Clear"}
                      </StatusPill>
                    ) : null}
                    <ArrowUpRight
                      size={14}
                      className="text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
