"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { createClient } from "~/lib/supabase/client";

interface SummaryState {
  status: "idle" | "loading" | "done" | "error";
  text?: string;
  errorMessage?: string;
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

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-primary" />
          AI grade summary
        </CardTitle>
        <Button
          size="sm"
          onClick={generate}
          disabled={state.status === "loading"}
        >
          {state.status === "loading"
            ? "Thinking…"
            : state.status === "done"
              ? "Regenerate"
              : "Generate summary"}
        </Button>
      </CardHeader>
      <CardContent>
        {state.status === "idle" && (
          <p className="text-sm text-muted-foreground">
            Get a personalized rundown of what you need to score on your
            upcoming assignments to hit your target grades. Up to 5 per week.
          </p>
        )}
        {state.status === "error" && (
          <p className="text-sm text-destructive">{state.errorMessage}</p>
        )}
        {state.status === "done" && (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {state.text}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
