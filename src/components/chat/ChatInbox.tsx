"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  LifeBuoy,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { sendPortalSupportMessage } from "@/app/interactions/actions";
import { useToast } from "@/components/ui/toast";
import {
  contactPolicyCopy,
  scanWithRecentContext,
} from "@/lib/safety/contact-filter";
import { cn, initials } from "@/lib/utils";

export type ChatThread = {
  id: string;
  peerName: string;
  peerRoleLabel: string;
  lastPreview?: string | null;
  lastAt?: string | null;
  unread?: boolean;
};

export type ChatBubble = {
  id: string;
  body: string;
  mine: boolean;
  createdAt: string;
};

export type SupportNote = {
  id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export function ChatInbox({
  portal,
  threads,
  activeId,
  messages,
  peerName,
  supportMessages = [],
  initialView = "chat",
}: {
  portal: "mentee" | "mentor";
  threads: ChatThread[];
  activeId?: string | null;
  messages: ChatBubble[];
  peerName?: string;
  supportMessages?: SupportNote[];
  initialView?: "chat" | "support";
}) {
  const router = useRouter();
  const toast = useToast();
  const [view, setView] = useState<"chat" | "support">(initialView);
  const [query, setQuery] = useState("");
  const [liveMessages, setLiveMessages] = useState<ChatBubble[]>(messages);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  // Support composer state
  const [supportSubject, setSupportSubject] = useState("");
  const [supportBody, setSupportBody] = useState("");
  const [supportPending, setSupportPending] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLiveMessages(messages);
  }, [messages, activeId]);

  useEffect(() => {
    if (activeId && initialView === "chat") {
      setView("chat");
    }
  }, [activeId, initialView]);

  // Live poll active conversation every 3s so neither side ever needs to refresh
  useEffect(() => {
    if (!activeId || view !== "chat") return;
    let cancelled = false;

    const poll = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch(
          `/api/chat/messages?conversationId=${encodeURIComponent(activeId)}`,
          { cache: "no-store" },
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          ok?: boolean;
          messages?: ChatBubble[];
        };
        if (data.ok && Array.isArray(data.messages) && !cancelled) {
          setLiveMessages((prev) => {
            if (
              prev.length === data.messages!.length &&
              prev[prev.length - 1]?.id ===
                data.messages![data.messages!.length - 1]?.id
            ) {
              return prev;
            }
            return data.messages!;
          });
        }
      } catch {
        // ignore transient network glitches during polling
      }
    };

    const timer = window.setInterval(poll, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [activeId, view]);

  // Auto-scroll to newest message when thread or message count changes
  useEffect(() => {
    if (view === "chat") {
      listEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [activeId, liveMessages.length, view]);

  const active = useMemo(
    () => threads.find((t) => t.id === activeId) || null,
    [threads, activeId],
  );

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.peerName.toLowerCase().includes(q) ||
        (t.lastPreview || "").toLowerCase().includes(q),
    );
  }, [threads, query]);

  const recentMyBodies = useMemo(
    () =>
      liveMessages
        .filter((m) => m.mine)
        .slice(-5)
        .map((m) => m.body),
    [liveMessages],
  );

  const liveScan = useMemo(
    () => scanWithRecentContext(draft, recentMyBodies),
    [draft, recentMyBodies],
  );

  async function handleSendChat(e?: React.FormEvent) {
    e?.preventDefault();
    if (!active || pending) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    // Friendly inline block before hitting the server
    const scan = scanWithRecentContext(trimmed, recentMyBodies);
    if (!scan.ok) {
      setSendError(
        `For safety, Mentorbees keeps mentoring inside the platform. Remove ${scan.reasons.join(", ")} before sending.`,
      );
      return;
    }

    setPending(true);
    setSendError(null);

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: active.id,
          body: trimmed,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: ChatBubble;
      };
      if (!res.ok || !data.ok || !data.message) {
        setSendError(
          data.error || "Could not send message. Please try again.",
        );
        toast.error("Message blocked");
      } else {
        setDraft("");
        setLiveMessages((prev) =>
          prev.some((m) => m.id === data.message!.id)
            ? prev
            : [...prev, data.message!],
        );
      }
    } catch {
      setSendError("Network error while sending. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleSendSupport(e: React.FormEvent) {
    e.preventDefault();
    if (supportPending) return;
    const trimmed = supportBody.trim();
    if (!trimmed) {
      setSupportError("Please write a message first.");
      return;
    }

    setSupportPending(true);
    setSupportError(null);
    const formData = new FormData();
    formData.set("subject", supportSubject.trim());
    formData.set("message", trimmed);

    try {
      const res = await sendPortalSupportMessage(formData);
      if (!res.ok) {
        setSupportError(res.error);
      } else {
        setSupportSubject("");
        setSupportBody("");
        toast.success("Support note sent");
        router.refresh();
      }
    } catch {
      setSupportError("Could not send support note. Please try again.");
    } finally {
      setSupportPending(false);
    }
  }

  return (
    <div className="mb-tray p-1.5">
      <div className="mb-card grid h-[calc(100vh-11.5rem)] min-h-[540px] max-h-[760px] overflow-hidden lg:grid-cols-[290px_1fr]">
        {/* Left rail: Search + Pinned Support + Threads */}
        <aside className="flex min-h-0 flex-col border-b border-line bg-[#faf9f7] lg:border-b-0 lg:border-r">
          <div className="border-b border-line p-3">
            <div className="relative">
              <Search
                size={13.5}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations…"
                className="h-8.5 w-full rounded-lg border border-line bg-white pl-8 pr-3 text-[12.5px] text-ink placeholder:text-muted focus:border-navy/40 focus:outline-none"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {/* Pinned Mentorbees Support */}
            <button
              type="button"
              onClick={() => setView("support")}
              className={cn(
                "flex w-full items-center gap-3 border-b border-line px-3.5 py-3 text-left transition",
                view === "support"
                  ? "bg-white shadow-[inset_3px_0_0_var(--color-honey)]"
                  : "hover:bg-white/70",
              )}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-honey/15 text-navy">
                <LifeBuoy size={16} className="text-navy" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13px] font-semibold text-navy">
                    Mentorbees Support
                  </p>
                  {supportMessages.length > 0 ? (
                    <span className="rounded-full bg-[#f0ede8] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-ink-soft">
                      {supportMessages.length}
                    </span>
                  ) : null}
                </div>
                <p className="truncate text-[11.5px] text-muted">
                  Direct line to the Mentorbees team
                </p>
              </div>
            </button>

            <div className="px-3.5 pb-1.5 pt-3">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Direct chats ({filteredThreads.length})
              </p>
            </div>

            {filteredThreads.length === 0 ? (
              <p className="px-4 py-6 text-[12.5px] text-ink-soft">
                {threads.length === 0
                  ? "No chats yet. Book a mentor or respond to a post to start one."
                  : "No conversations match your search."}
              </p>
            ) : (
              filteredThreads.map((thread) => {
                const selected = view === "chat" && thread.id === activeId;
                return (
                  <Link
                    key={thread.id}
                    href={`/${portal}/messages?c=${thread.id}`}
                    onClick={() => {
                      setView("chat");
                      setSendError(null);
                    }}
                    className={cn(
                      "block border-b border-line/60 px-3.5 py-3 transition",
                      selected
                        ? "bg-white shadow-[inset_3px_0_0_var(--color-navy)]"
                        : "hover:bg-white/70",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/10 text-[11px] font-semibold text-navy">
                        {(() => {
                          const [first = "M", last = "B"] =
                            thread.peerName.split(" ");
                          return initials(first, last);
                        })()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[13px] font-semibold text-navy">
                            {thread.peerName}
                          </p>
                          {thread.unread ? (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-honey" />
                          ) : null}
                        </div>
                        <p className="truncate text-[11.5px] text-muted">
                          {thread.lastPreview || thread.peerRoleLabel}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </aside>

        {/* Right pane: Support OR Active Chat */}
        <section className="flex min-h-0 flex-col bg-white">
          {view === "support" ? (
            <>
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-honey/15 text-navy">
                    <LifeBuoy size={15} />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-navy">
                      Mentorbees Support
                    </p>
                    <p className="text-[11.5px] text-muted">
                      Ask about sessions, billing, profile approval, or anything else
                    </p>
                  </div>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#faf9f7] px-5 py-4">
                {supportMessages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-honey/15 text-navy">
                      <LifeBuoy size={20} />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-navy">
                      How can we help?
                    </p>
                    <p className="mt-1 max-w-xs text-[12.5px] text-ink-soft">
                      Send a note below and the Mentorbees team will reply directly to
                      your account.
                    </p>
                  </div>
                ) : (
                  supportMessages.map((m) => (
                    <article
                      key={m.id}
                      className="rounded-xl border border-line bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
                        <span>
                          {new Date(m.createdAt).toLocaleString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                            m.isRead
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800",
                          )}
                        >
                          <CheckCircle2 size={11} />
                          {m.isRead ? "Seen by team" : "Awaiting review"}
                        </span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-ink">
                        {m.message}
                      </p>
                    </article>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSendSupport}
                className="border-t border-line bg-white p-3.5"
              >
                {supportError ? (
                  <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>{supportError}</span>
                  </div>
                ) : null}
                <input
                  type="text"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder="Subject (optional)…"
                  className="mb-2 h-8.5 w-full rounded-lg border border-line bg-[#faf9f7] px-3 text-[12.5px] text-ink placeholder:text-muted focus:border-navy/40 focus:bg-white focus:outline-none"
                  disabled={supportPending}
                />
                <div className="flex items-end gap-2">
                  <textarea
                    value={supportBody}
                    onChange={(e) => {
                      setSupportBody(e.target.value);
                      if (supportError) setSupportError(null);
                    }}
                    rows={2}
                    placeholder="Write a note to Mentorbees support…"
                    className="min-h-[44px] flex-1 resize-none rounded-lg border border-line bg-[#faf9f7] px-3 py-2 text-[13px] text-ink placeholder:text-muted focus:border-navy/40 focus:bg-white focus:outline-none"
                    disabled={supportPending}
                  />
                  <button
                    type="submit"
                    disabled={supportPending || !supportBody.trim()}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-navy px-4 text-[12.5px] font-semibold text-white transition hover:bg-navy-deep disabled:opacity-50"
                    style={{ color: "#ffffff" }}
                  >
                    <Send size={13.5} />
                    {supportPending ? "Sending…" : "Send"}
                  </button>
                </div>
              </form>
            </>
          ) : active ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy/10 text-[11px] font-semibold text-navy">
                    {(() => {
                      const [first = "M", last = "B"] = (
                        peerName || active.peerName
                      ).split(" ");
                      return initials(first, last);
                    })()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-navy">
                      {peerName || active.peerName}
                    </p>
                    <p className="text-[11.5px] text-muted">
                      {active.peerRoleLabel}
                    </p>
                  </div>
                </div>
                <span
                  title={contactPolicyCopy()}
                  className="hidden items-center gap-1.5 rounded-full border border-line bg-[#faf9f7] px-2.5 py-1 text-[11px] font-medium text-ink-soft sm:inline-flex"
                >
                  <ShieldCheck size={12.5} className="text-emerald-600" />
                  Protected chat
                </span>
              </div>

              <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto bg-[#faf9f7] px-5 py-4">
                {liveMessages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy/8 text-navy">
                      <MessageSquare size={19} />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-navy">
                      Start the conversation
                    </p>
                    <p className="mt-1 max-w-xs text-[12.5px] text-ink-soft">
                      Say hello and plan your mentoring session right here inside
                      Mentorbees.
                    </p>
                  </div>
                ) : (
                  liveMessages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex",
                        message.mine ? "justify-end" : "justify-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[68%]",
                          message.mine
                            ? "rounded-br-md bg-navy text-white shadow-[0_1px_2px_rgba(12,27,51,0.18)]"
                            : "rounded-bl-md border border-line bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
                        )}
                        style={message.mine ? { color: "#ffffff" } : undefined}
                      >
                        <p className="whitespace-pre-wrap">{message.body}</p>
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            message.mine ? "text-white/65" : "text-muted",
                          )}
                        >
                          {new Date(message.createdAt).toLocaleString("en-GB", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={listEndRef} />
              </div>

              <form
                onSubmit={handleSendChat}
                className="border-t border-line bg-white p-3.5"
              >
                {sendError || (!liveScan.ok && draft.trim().length > 0) ? (
                  <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                    <AlertTriangle
                      size={14}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />
                    <span>
                      {sendError ||
                        `Heads up: remove ${liveScan.reasons.join(", ")} before sending. Mentorbees keeps contact details off-platform for safety.`}
                    </span>
                  </div>
                ) : null}

                <div className="flex items-end gap-2">
                  <textarea
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      if (sendError) setSendError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSendChat();
                      }
                    }}
                    rows={2}
                    placeholder="Write a message… (Enter to send, Shift+Enter for new line)"
                    className="min-h-[44px] flex-1 resize-none rounded-lg border border-line bg-[#faf9f7] px-3 py-2 text-[13px] text-ink placeholder:text-muted focus:border-navy/40 focus:bg-white focus:outline-none"
                    disabled={pending}
                  />
                  <button
                    type="submit"
                    disabled={pending || !draft.trim() || !liveScan.ok}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-navy px-4 text-[12.5px] font-semibold text-white transition hover:bg-navy-deep disabled:opacity-45"
                    style={{ color: "#ffffff" }}
                  >
                    <Send size={13.5} />
                    {pending ? "Sending…" : "Send"}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0ede8] text-navy">
                <MessageSquare size={22} />
              </span>
              <p className="mt-4 font-display text-2xl text-navy">
                Your mentoring inbox
              </p>
              <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-ink-soft">
                Select a conversation on the left, or click{" "}
                <button
                  type="button"
                  onClick={() => setView("support")}
                  className="font-semibold text-navy underline decoration-honey underline-offset-4"
                >
                  Mentorbees Support
                </button>{" "}
                to message our team.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
