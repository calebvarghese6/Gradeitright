"use client";

import {
  AlertCircle,
  Bot,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MarkdownLite } from "~/components/ai/markdown-lite";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { createClient } from "~/lib/supabase/client";
import { cn } from "~/lib/utils";

const MAX_HISTORY = 20;
const MAX_TEXTAREA_HEIGHT = 128;
const TEASER_DELAY_MS = 1800;

const SUGGESTIONS = [
  "What do I need on my final to get an A?",
  "Which class needs my attention most?",
  "What happens if I get an 85 on my next test?",
  "Am I on track for my target grades?",
];

const WIDGET_GRADIENT = "from-amber-500 via-orange-500 to-rose-500";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

function MessageAvatar({ role }: { role: ChatMessage["role"] }) {
  if (role === "assistant") {
    return (
      <div
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br shadow-sm",
          WIDGET_GRADIENT,
        )}
      >
        <Bot className="size-3.5 text-white" />
      </div>
    );
  }

  return (
    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
      <UserIcon className="size-3.5" />
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-0.5">
      <span
        className="size-1.5 animate-typing-dot rounded-full bg-current"
        style={{ animationDelay: "0ms" }}
      />
      <span
        className="size-1.5 animate-typing-dot rounded-full bg-current"
        style={{ animationDelay: "150ms" }}
      />
      <span
        className="size-1.5 animate-typing-dot rounded-full bg-current"
        style={{ animationDelay: "300ms" }}
      />
    </span>
  );
}

export function FloatingAiChat() {
  const [open, setOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowTeaser(true), TEASER_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scrolls on new/updated messages, not read in the body
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (input === "" && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [input]);

  function openChat() {
    setOpen(true);
    setShowTeaser(false);
  }

  function closeChat() {
    setOpen(false);
    setFullscreen(false);
  }

  async function send(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    setError(null);
    setInput("");
    setSending(true);

    const history = [
      ...messages,
      { id: nextId.current++, role: "user", content: text } as const,
    ];
    setMessages(history);

    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("No active session — sign in again.");
        return;
      }

      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: history
            .slice(-MAX_HISTORY)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}));
        setError(body.message ?? "Couldn't reach the AI assistant.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", content: "" },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === "assistant") {
            next[next.length - 1] = { ...last, content: last.content + chunk };
          }
          return next;
        });
      }
    } catch {
      setError("Couldn't reach the AI assistant.");
    } finally {
      setSending(false);
    }
  }

  function handleTextareaInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  if (!open) {
    return (
      <div className="fixed right-6 bottom-6 z-50 flex flex-col items-end gap-3">
        {showTeaser && (
          <div className="animate-panel-pop relative max-w-[15rem] rounded-2xl rounded-br-sm border border-border/60 bg-card px-3.5 py-2.5 text-sm shadow-xl">
            <button
              type="button"
              onClick={() => setShowTeaser(false)}
              aria-label="Dismiss"
              className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border border-border/60 bg-muted text-muted-foreground hover:text-foreground"
            >
              <X className="size-2.5" />
            </button>
            Hey! Want to know what you need to hit your target grades?
          </div>
        )}
        <button
          type="button"
          onClick={openChat}
          aria-label="Open AI grade assistant"
          className="group relative flex size-16 items-center justify-center rounded-full shadow-xl shadow-orange-500/30 transition-transform hover:scale-105"
        >
          <span
            className={cn(
              "absolute inset-0 animate-ping rounded-full bg-gradient-to-br opacity-40",
              WIDGET_GRADIENT,
            )}
          />
          <span
            className={cn(
              "relative flex size-full items-center justify-center rounded-full bg-gradient-to-br",
              WIDGET_GRADIENT,
            )}
          >
            <Bot className="size-7 text-white" />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "animate-panel-pop fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-2xl",
        fullscreen
          ? "inset-4 sm:inset-10"
          : "right-6 bottom-6 h-[38rem] max-h-[calc(100vh-3rem)] w-[23rem] max-w-[calc(100vw-3rem)]",
      )}
    >
      <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
        <div
          className={cn(
            "relative flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg shadow-orange-500/25",
            WIDGET_GRADIENT,
          )}
        >
          <Bot className="size-5 text-white" />
          <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-card bg-success" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold">Grade Assistant</p>
          <p className="text-xs text-muted-foreground">
            Online · answers straight from your real grades
          </p>
        </div>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={() => setFullscreen((f) => !f)}
          aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
        >
          {fullscreen ? (
            <Minimize2 className="size-4" />
          ) : (
            <Maximize2 className="size-4" />
          )}
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={closeChat}
          aria-label="Close"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-hidden p-3">
        <div className="flex flex-1 flex-col overflow-y-auto rounded-xl border border-border/60 bg-muted/20 p-3">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
              <div
                className={cn(
                  "flex size-14 items-center justify-center rounded-full bg-gradient-to-br shadow-lg shadow-orange-500/25",
                  WIDGET_GRADIENT,
                )}
              >
                <Sparkles className="size-7 text-white" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold">Hey! What do you want to know?</p>
                <p className="text-sm text-muted-foreground">
                  Ask me anything about your grades — I'll give it to you
                  straight.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col gap-4">
              {messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex animate-message-in items-end gap-2",
                      isUser ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    <MessageAvatar role={m.role} />
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap shadow-sm",
                        isUser
                          ? cn(
                              "rounded-br-sm bg-gradient-to-br text-white",
                              WIDGET_GRADIENT,
                            )
                          : "rounded-bl-sm border border-border/60 bg-card text-foreground",
                      )}
                    >
                      {m.content ? (
                        isUser ? (
                          m.content
                        ) : (
                          <MarkdownLite text={m.content} className="gap-2" />
                        )
                      ) : m.role === "assistant" && sending ? (
                        <TypingDots />
                      ) : null}
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}

        <form
          className="flex items-end gap-2 rounded-2xl border border-input bg-background p-1.5 shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            placeholder="What do I need on my final to get an A?"
            disabled={sending}
            rows={1}
            className="max-h-32 min-h-9 resize-none border-0 bg-transparent px-2.5 py-1.5 shadow-none focus-visible:ring-0"
          />
          <Button
            type="submit"
            size="icon"
            disabled={sending || !input.trim()}
            className={cn(
              "mb-0.5 shrink-0 rounded-full bg-gradient-to-br hover:opacity-90",
              WIDGET_GRADIENT,
            )}
          >
            <Send className="size-4 text-white" />
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground">
          Up to 10 messages a day
        </p>
      </div>
    </div>
  );
}
