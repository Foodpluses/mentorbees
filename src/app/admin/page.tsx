import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

function roleBadge(role: string) {
  if (role === "ADMIN") return "admin-badge admin-badge-admin";
  if (role === "MENTOR") return "admin-badge admin-badge-mentor";
  return "admin-badge admin-badge-mentee";
}

export default async function AdminOverviewPage() {
  const [users, mentors, mentees, subs, messages, posts] = await Promise.all([
    prisma.user.count(),
    prisma.mentorProfile.count(),
    prisma.menteeProfile.count(),
    prisma.subscription.count({ where: { status: { in: ["ACTIVE", "TRIALING"] } } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.jobPost.count({ where: { status: "OPEN" } }),
  ]);

  const cards = [
    { label: "Total users", value: users, href: "/admin/users" },
    { label: "Mentors", value: mentors, href: "/admin/mentors" },
    { label: "Mentees", value: mentees, href: "/admin/users" },
    { label: "Active subscriptions", value: subs, href: "/admin/subscriptions" },
    { label: "Unread messages", value: messages, href: "/admin/messages" },
    { label: "Open posts", value: posts, href: "/admin/posts" },
  ];

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[1.75rem] leading-tight text-navy">Overview</h1>
        <p className="mt-1 text-[13px] text-ink-soft">
          Operations snapshot for Mentorbees.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="admin-panel rounded-xl p-4 transition hover:border-navy/20 hover:shadow-[var(--shadow-soft)]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              {card.label}
            </p>
            <p className="mt-2 font-display text-3xl text-navy">{card.value}</p>
          </Link>
        ))}
      </div>

      <section className="admin-panel overflow-hidden rounded-xl">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-[13px] font-semibold text-navy">Recent signups</h2>
          <Link href="/admin/users" className="text-[12px] font-medium text-ink-soft hover:text-navy">
            View all
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table min-w-[700px]">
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
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef1f5] text-xs font-semibold text-navy">
                        {initials(user.firstName, user.lastName)}
                      </span>
                      <span className="font-medium text-navy">
                        {user.firstName} {user.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="text-ink-soft">{user.email}</td>
                  <td>
                    <span className={roleBadge(user.role)}>{user.role}</span>
                  </td>
                  <td className="text-ink-soft">
                    {user.createdAt.toLocaleDateString("en-GB")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
