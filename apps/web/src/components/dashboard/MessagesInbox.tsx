import * as React from "react";
import { MessageSquare, Send } from "lucide-react";

import { Badge, Button, Card, EmptyState, Input } from "@/components";
import { cn } from "@/lib/utils";
import type { ConversationThread } from "@/types/marketplace";

export interface MessagesInboxProps {
  threads: ConversationThread[];
  onSendMessage: (threadId: string, text: string) => void;
  onSelectProperty: (propertyId: string) => void;
  emptyTitle: string;
  emptyDescription: string;
}

export function MessagesInbox({
  threads,
  onSendMessage,
  onSelectProperty,
  emptyTitle,
  emptyDescription,
}: MessagesInboxProps) {
  const [selectedId, setSelectedId] = React.useState<string>(() => threads[0]?.id ?? "");
  const [draft, setDraft] = React.useState("");
  const [error, setError] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (!threads.some((t) => t.id === selectedId)) {
      setSelectedId(threads[0]?.id ?? "");
    }
  }, [selectedId, threads]);

  const activeThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  if (threads.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeThread) return;
    if (draft.trim().length < 2) {
      setError("Enter a message before sending.");
      return;
    }
    setError(undefined);
    onSendMessage(activeThread.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="overflow-hidden lg:col-span-5">
        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
          <h2 className="font-display text-sm font-bold text-[#172033]">
            Conversations ({threads.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {threads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setSelectedId(thread.id)}
              className={cn(
                "flex w-full flex-col gap-1 px-4 py-3.5 text-left transition-colors",
                activeThread?.id === thread.id ? "bg-navy-50/80" : "hover:bg-slate-50",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-display text-sm font-bold text-[#172033]">
                  {thread.counterpartName}
                </span>
                <span className="shrink-0 text-[11px] text-[#64748B]">{thread.lastUpdated}</span>
              </div>
              <p className="truncate text-xs font-medium text-navy">{thread.propertyTitle}</p>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs text-[#64748B]">
                  {thread.messages[thread.messages.length - 1]?.text ?? ""}
                </p>
                {thread.unreadCount > 0 ? (
                  <Badge variant="gold" className="shrink-0 px-2 py-0 text-[10px]">
                    {thread.unreadCount} new
                  </Badge>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      </Card>

      {activeThread ? (
        <Card className="flex flex-col overflow-hidden lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div>
              <p className="font-display text-sm font-bold text-[#172033]">
                {activeThread.counterpartName}
              </p>
              <p className="text-xs text-[#64748B]">
                {activeThread.counterpartRole} • {activeThread.propertyTitle}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectProperty(activeThread.propertyId)}
            >
              View Listing
            </Button>
          </div>

          <div className="flex-1 space-y-3 p-5 max-h-[360px] overflow-y-auto">
            {activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col",
                  msg.sender === "me" ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    msg.sender === "me"
                      ? "bg-navy text-white"
                      : "border border-slate-200 bg-slate-50 text-[#172033]",
                  )}
                >
                  {msg.text}
                </div>
                <span className="mt-1 text-[11px] text-[#94A3B8]">{msg.timestamp}</span>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 border-t border-slate-100 bg-white p-4 sm:flex-row sm:items-start"
          >
            <div className="flex-1">
              <Input
                aria-label="Reply message"
                placeholder="Write a reply..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                error={error}
              />
            </div>
            <Button type="submit" className="shrink-0">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send</span>
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
