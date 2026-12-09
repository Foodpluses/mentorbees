"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  LifeBuoy,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NotificationItem } from "@/app/api/notifications/route";
import { cn } from "@/lib/utils";

function formatRelative(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function itemIcon(kind: NotificationItem["kind"]) {
  switch (kind) {
    case "message":
      return MessageSquare;
    case "booking":
      return CalendarDays;
    case "interest":
      return Briefcase;
    case "support":
      return LifeBuoy;
    case "approval":
      return UserCheck;
  }
}

export function TopBarNotifications({
  portal,
}: {
  portal: "mentee" | "mentor" | "admin";
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`/api/notifications?portal=${portal}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setUnreadMessages(Number(data.unreadMessages || 0));
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      // ignore transient network errors
    }
  }, [portal]);

  useEffect(() => {
    void fetchNotifications();
    const timer = setInterval(() => {
      void fetchNotifications();
    }, 30_000);
    return () => clearInterval(timer);
  }, [fetchNotifications, pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const unreadTotal = items.filter((i) => i.unread).length;
  const messagesHref = `/${portal}/messages`;
  const onMessagesPage = pathname === messagesHref;

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      {/* Quick access to Messages */}
      <Link
        href={messagesHref}
        title="Messages"
        aria-label={
          unreadMessages > 0
            ? `Messages (${unreadMessages} unread)`
            : "Messages"
        }
        className={cn(
          "relative inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border transition",
          onMessagesPage
            ? "border-navy bg-navy text-white"
            : "border-[#e4e1db] bg-white text-ink-soft hover:border-[#cfc9be] hover:text-navy",
        )}
        style={onMessagesPage ? { color: "#ffffff" } : undefined}
      >
        <MessageSquare size={15} strokeWidth={1.85} />
        {unreadMessages > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-honey px-1 text-[10px] font-bold leading-none text-navy shadow-[0_1px_3px_rgba(0,0,0,0.2)]">
            {unreadMessages > 9 ? "9+" : unreadMessages}
          </span>
        ) : null}
      </Link>

      {/* Notification Center Bell */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Notifications"
        aria-label={
          unreadTotal > 0
            ? `Notifications (${unreadTotal} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        className={cn(
          "relative inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border transition",
          open
            ? "border-navy bg-navy text-white"
            : "border-[#e4e1db] bg-white text-ink-soft hover:border-[#cfc9be] hover:text-navy",
        )}
        style={open ? { color: "#ffffff" } : undefined}
      >
        <Bell size={15} strokeWidth={1.85} />
        {unreadTotal > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-honey opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-honey ring-2 ring-white" />
          </span>
        ) : null}
      </button>

      {/* Notification Center Popover */}
      {open ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[330px] overflow-hidden rounded-2xl border border-[#e4e1db] bg-white shadow-[0_18px_48px_rgba(15,23,42,0.14)] sm:w-[360px]">
          <div className="flex items-center justify-between border-b border-[#efede8] px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-semibold text-navy">
                Notifications
              </p>
              {unreadTotal > 0 ? (
                <span className="rounded-full bg-honey/20 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-navy">
                  {unreadTotal} new
                </span>
              ) : null}
            </div>
            <Link
              href={messagesHref}
              onClick={() => setOpen(false)}
              className="text-[11.5px] font-semibold text-navy hover:underline"
            >
              Open inbox
            </Link>
          </div>

          <div className="max-h-[360px] overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f3ef] text-emerald-600">
                  <CheckCircle2 size={18} />
                </span>
                <p className="mt-3 text-[13px] font-semibold text-navy">
                  All caught up
                </p>
                <p className="mt-1 text-[12px] text-muted">
                  New messages, session requests, and updates will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#f2f0ec]">
                {items.map((item) => {
                  const Icon = itemIcon(item.kind);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-start gap-3 px-4 py-3 transition hover:bg-[#faf9f7]",
                          item.unread && "bg-[#fffdf8]",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                            item.unread
                              ? "bg-honey/15 text-navy"
                              : "bg-[#f2f0ec] text-ink-soft",
                          )}
                        >
                          <Icon size={14.5} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[12.5px] font-semibold text-navy">
                              {item.title}
                            </p>
                            <span className="shrink-0 text-[10.5px] text-muted">
                              {formatRelative(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-ink-soft">
                            {item.body}
                          </p>
                        </div>
                        {item.unread ? (
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-honey" />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
