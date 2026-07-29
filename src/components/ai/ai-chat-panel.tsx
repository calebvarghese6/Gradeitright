"use client";

import { MessageCircle, Send } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { createClient } from "~/lib/supabase/client";
import { cn } from "~/lib/utils";

const MAX_HISTORY = 20;

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

export function AiChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(0);

  async function send() {
    const text = input.trim();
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

  return (
    <Card>
      <CardHeader className="space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="size-4 text-primary" />
          Ask the AI assistant
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Ask what you need on a specific assignment, or what a hypothetical
          score would do to your grade. Up to 10 messages per day.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {messages.length > 0 && (
          <div className="flex max-h-96 flex-col gap-3 overflow-y-auto rounded-md border border-border p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap",
                  m.role === "user"
                    ? "self-end bg-primary text-primary-foreground"
                    : "self-start bg-muted text-foreground",
                )}
              >
                {m.content || (m.role === "assistant" && sending ? "…" : "")}
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What do I need on my final to get an A?"
            disabled={sending}
          />
          <Button type="submit" size="icon" disabled={sending || !input.trim()}>
            <Send className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
