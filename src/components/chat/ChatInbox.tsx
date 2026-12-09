"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sendConversationMessage } from "@/app/interactions/actions";
import { Button } from "@/components/ui/Button";
import { contactPolicyCopy } from "@/lib/safety/contact-filter";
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

export function ChatInbox({
  portal,
  threads,
  activeId,
  messages,
  peerName,
}: {
  portal: "mentee" | "mentor";
  threads: ChatThread[];
  activeId?: string | null;
  messages: ChatBubble[];
  peerName?: string;
}) {
  const [pending, setPending] = useState(false);
  const active = useMemo(
    () => threads.find((t) => t.id === activeId) || null,
    [threads, activeId],
  );

  return (
    <div className="grid min-h-[560px] overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-[280px_1fr]">
      <aside className="border-b border-line lg:border-b-0 lg:border-r">
        <div className="border-b border-line px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Conversations
          </p>
        </div>
        <div className="max-h-[240px] overflow-y-auto lg:max-h-[560px]">
          {threads.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-soft">
              No chats yet. Book a mentor or respond to a post to start one.
            </p>
          ) : (
            threads.map((thread) => {
              const selected = thread.id === activeId;
              return (
                <Link
                  key={thread.id}
                  href={`/${portal}/messages?c=${thread.id}`}
                  className={cn(
                    "block border-b border-line px-4 py-3 transition hover:bg-[#f7f8fa]",
                    selected && "bg-[#f4f6f8]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef1f5] text-[11px] font-semibold text-navy">
                      {(() => {
                        const [first = "M", last = "B"] =
                          thread.peerName.split(" ");
                        return initials(first, last);
                      })()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-navy">
                          {thread.peerName}
                        </p>
                        {thread.unread ? (
                          <span className="h-2 w-2 rounded-full bg-honey" />
                        ) : null}
                      </div>
                      <p className="truncate text-[12px] text-muted">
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

      <section className="flex min-h-[360px] flex-col">
        {active ? (
          <>
            <div className="border-b border-line px-4 py-3 sm:px-5">
              <p className="text-sm font-semibold text-navy">
                {peerName || active.peerName}
              </p>
              <p className="text-[12px] text-muted">{active.peerRoleLabel}</p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fafbfc] px-4 py-4 sm:px-5">
              {messages.length === 0 ? (
                <p className="text-sm text-ink-soft">
                  Say hello and keep the conversation on Mentorbees.
                </p>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex",
                      message.mine ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[70%]",
                        message.mine
                          ? "bg-navy text-white"
                          : "border border-line bg-white text-ink-soft",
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
            </div>
            <form
              action={async (formData) => {
                setPending(true);
                try {
                  await sendConversationMessage(formData);
                } finally {
                  setPending(false);
                }
              }}
              className="border-t border-line bg-white p-4"
            >
              <input type="hidden" name="conversationId" value={active.id} />
              <input type="hidden" name="portal" value={portal} />
              <textarea
                name="body"
                required
                rows={3}
                placeholder="Write a message…"
                className="input-field"
                disabled={pending}
              />
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                {contactPolicyCopy()}
              </p>
              <Button
                type="submit"
                loading={pending}
                loadingText="Sending…"
                className="mt-3"
              >
                Send message
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center px-6 text-center">
            <div>
              <p className="font-display text-2xl text-navy">Your mentoring inbox</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
                Select a conversation, or start one from a mentor profile or job
                post response.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
