"use client";

import { AlertCircle, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { createClient } from "~/lib/supabase/client";

interface SummaryState {
  status: "idle" | "loading" | "done" | "error";
  text?: string;
  errorMessage?: string;
}

type Block =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

function parseSummaryMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  let currentList: string[] = [];
  let currentPara: string[] = [];

  function flushList() {
    if (currentList.length > 0)
      blocks.push({ type: "list", items: currentList });
    currentList = [];
  }
  function flushPara() {
    if (currentPara.length > 0) {
      blocks.push({ type: "paragraph", text: currentPara.join(" ") });
    }
    currentPara = [];
  }

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trim();
    if (line === "") {
      flushList();
      flushPara();
      continue;
    }

    const headingMatch = line.match(/^#{1,6}\s+(.*)$/);
    if (headingMatch?.[1]) {
      flushList();
      flushPara();
      blocks.push({ type: "heading", text: headingMatch[1] });
      continue;
    }

    const boldOnlyMatch = line.match(/^\*\*(.+)\*\*:?$/);
    if (boldOnlyMatch?.[1] && currentList.length === 0) {
      flushPara();
      blocks.push({ type: "heading", text: boldOnlyMatch[1] });
      continue;
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch?.[1]) {
      flushPara();
      currentList.push(bulletMatch[1]);
      continue;
    }

    flushList();
    currentPara.push(line);
  }
  flushList();
  flushPara();

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => {
    const key = `${i}-${part.slice(0, 8)}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function SummaryContent({ text }: { text: string }) {
  const blocks = parseSummaryMarkdown(text);

  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, i) => {
        const key = `${block.type}-${i}`;
        if (block.type === "heading") {
          return (
            <div key={key} className="flex items-center gap-2 pt-2 first:pt-0">
              <span className="h-3.5 w-1 shrink-0 rounded-full bg-gradient-to-b from-blue-600 to-violet-600" />
              <h3 className="text-sm font-semibold">
                {renderInline(block.text)}
              </h3>
            </div>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={key} className="flex flex-col gap-1.5 pl-3.5">
              {block.items.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-sm leading-relaxed text-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-500" />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={key}
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export function AiSummaryPanel() {
  const [state, setState] = useState<SummaryState>({ status: "idle" });

  async function generate() {
    setState({ status: "loading" });

    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setState({
          status: "error",
          errorMessage: "No active session — sign in again.",
        });
        return;
      }

      const response = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setState({
          status: "error",
          errorMessage:
            body.message ?? "Couldn't generate a summary right now.",
        });
        return;
      }

      setState({ status: "done", text: body.summary });
    } catch {
      setState({ status: "error", errorMessage: "Couldn't reach the server." });
    }
  }

  const isLoading = state.status === "loading";

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-blue-500/25">
            <Sparkles className="size-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-base">AI Grade Summary</CardTitle>
            <p className="text-xs text-muted-foreground">
              A personalized read on your targets
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="min-h-40 rounded-xl border border-border/60 bg-muted/20 p-4">
          {state.status === "idle" && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-blue-500/25">
                <Sparkles className="size-6 text-white" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">
                  Get your personalized rundown
                </p>
                <p className="mx-auto max-w-xs text-sm text-muted-foreground">
                  See exactly what you need to score on what's left to hit every
                  target grade. Up to 5 per week.
                </p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col gap-3">
              <div className="h-4 w-1/3 animate-pulse rounded-full bg-muted-foreground/20" />
              <div className="h-3 w-full animate-pulse rounded-full bg-muted-foreground/15" />
              <div className="h-3 w-5/6 animate-pulse rounded-full bg-muted-foreground/15" />
              <div className="mt-2 h-4 w-1/4 animate-pulse rounded-full bg-muted-foreground/20" />
              <div className="h-3 w-2/3 animate-pulse rounded-full bg-muted-foreground/15" />
            </div>
          )}

          {state.status === "error" && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {state.errorMessage}
            </div>
          )}

          {state.status === "done" && state.text && (
            <SummaryContent text={state.text} />
          )}
        </div>

        <Button
          onClick={generate}
          disabled={isLoading}
          className="w-full gap-2 bg-gradient-to-br from-blue-600 to-violet-600 hover:from-blue-600/90 hover:to-violet-600/90"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Thinking…
            </>
          ) : state.status === "done" ? (
            <>
              <RefreshCw className="size-4" />
              Regenerate
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              Generate summary
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
