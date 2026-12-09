import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export type NotificationItem = {
  id: string;
  kind: "message" | "booking" | "interest" | "support" | "approval";
  title: string;
  body: string;
  href: string;
  createdAt: string;
  unread: boolean;
};

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ unreadMessages: 0, items: [] }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const portal = searchParams.get("portal") || "mentee";
  const userId = session.user.id;

  const items: NotificationItem[] = [];
  let unreadMessages = 0;

  if (portal === "admin" && session.user.role === "ADMIN") {
    const [unreadSupport, pendingMentors] = await Promise.all([
      prisma.contactMessage.findMany({
        where: { isRead: false },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.mentorProfile.findMany({
        where: { isApproved: false },
        include: { user: { select: { firstName: true, lastName: true } } },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
    ]);

    unreadMessages = unreadSupport.length;

    for (const m of unreadSupport) {
      items.push({
        id: `support-${m.id}`,
        kind: "support",
        title: `Support note from ${m.name}`,
        body: m.message.slice(0, 90),
        href: "/admin/messages",
        createdAt: m.createdAt.toISOString(),
        unread: true,
      });
    }

    for (const mp of pendingMentors) {
      items.push({
        id: `mentor-${mp.id}`,
        kind: "approval",
        title: `Mentor awaiting approval`,
        body: `${mp.user.firstName} ${mp.user.lastName} submitted a mentor profile.`,
        href: "/admin/mentors",
        createdAt: mp.createdAt.toISOString(),
        unread: true,
      });
    }

    return NextResponse.json({ unreadMessages, items });
  }

  // Mentee or Mentor portal
  const conversations = await prisma.conversation.findMany({
    where:
      portal === "mentor" ? { mentorId: userId } : { menteeId: userId },
    include: {
      mentor: { select: { firstName: true, lastName: true } },
      mentee: { select: { firstName: true, lastName: true } },
      messages: {
        where: { senderId: { not: userId }, readAt: null },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    take: 20,
  });

  for (const c of conversations) {
    const latestUnread = c.messages[0];
    if (!latestUnread) continue;
    unreadMessages += 1;
    const peer = c.mentorId === userId ? c.mentee : c.mentor;
    items.push({
      id: `msg-${latestUnread.id}`,
      kind: "message",
      title: `New message from ${peer.firstName} ${peer.lastName}`,
      body: latestUnread.body.slice(0, 90),
      href: `/${portal}/messages?c=${c.id}`,
      createdAt: latestUnread.createdAt.toISOString(),
      unread: true,
    });
  }

  if (portal === "mentor") {
    const pendingBookings = await prisma.booking.findMany({
      where: { mentorId: userId, status: "PENDING" },
      include: { mentee: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
      take: 4,
    });

    for (const b of pendingBookings) {
      items.push({
        id: `booking-${b.id}`,
        kind: "booking",
        title: `Session request from ${b.mentee.firstName} ${b.mentee.lastName}`,
        body: b.title,
        href: "/mentor/bookings",
        createdAt: b.createdAt.toISOString(),
        unread: true,
      });
    }
  } else {
    const [pendingInterests, upcomingBookings] = await Promise.all([
      prisma.jobInterest.findMany({
        where: {
          status: "PENDING",
          jobPost: { postedById: userId, status: "OPEN" },
        },
        include: {
          mentor: { select: { firstName: true, lastName: true } },
          jobPost: { select: { title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 4,
      }),
      prisma.booking.findMany({
        where: {
          menteeId: userId,
          status: "ACCEPTED",
          startsAt: { gte: new Date() },
        },
        include: { mentor: { select: { firstName: true, lastName: true } } },
        orderBy: { startsAt: "asc" },
        take: 3,
      }),
    ]);

    for (const interest of pendingInterests) {
      items.push({
        id: `interest-${interest.id}`,
        kind: "interest",
        title: `${interest.mentor.firstName} ${interest.mentor.lastName} is interested`,
        body: `Responded to “${interest.jobPost.title}”`,
        href: "/mentee/posts",
        createdAt: interest.createdAt.toISOString(),
        unread: true,
      });
    }

    for (const b of upcomingBookings) {
      items.push({
        id: `booking-${b.id}`,
        kind: "booking",
        title: `Upcoming session with ${b.mentor.firstName} ${b.mentor.lastName}`,
        body: `${b.title} · ${b.startsAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`,
        href: "/mentee/meetings",
        createdAt: b.createdAt.toISOString(),
        unread: false,
      });
    }
  }

  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return NextResponse.json({
    unreadMessages,
    items: items.slice(0, 10),
  });
}
