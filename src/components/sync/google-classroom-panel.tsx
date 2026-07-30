"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "~/components/ui/button";

interface GoogleClassroomPanelProps {
  connected: boolean;
  connectedEmail: string | null;
}

export function GoogleClassroomPanel({
  connected,
  connectedEmail,
}: GoogleClassroomPanelProps) {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSync() {
    setSyncing(true);
    setMessage(null);
    try {
      const response = await fetch("/api/classroom/sync", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message ?? "Sync failed.");
        return;
      }
      setMessage(
        `Synced ${data.classesCreated} new class${data.classesCreated === 1 ? "" : "es"} and ${
          data.assignmentsCreated + data.recordsUpdated
        } assignment${data.assignmentsCreated + data.recordsUpdated === 1 ? "" : "s"}.`,
      );
      router.refresh();
    } catch {
      setMessage("Could not reach GradeItRight. Try again.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    setMessage(null);
    try {
      await fetch("/api/classroom/disconnect", { method: "POST" });
      router.refresh();
    } finally {
      setDisconnecting(false);
    }
  }

  if (!connected) {
    return (
      <Button asChild variant="success" className="self-start">
        <a href="/api/classroom/connect">Connect Google Classroom</a>
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Connected{connectedEmail ? ` as ${connectedEmail}` : ""}.
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="success"
          onClick={handleSync}
          disabled={syncing || disconnecting}
        >
          {syncing && <Loader2 className="size-4 animate-spin" />}
          Sync now
        </Button>
        <Button
          variant="outline"
          onClick={handleDisconnect}
          disabled={syncing || disconnecting}
        >
          Disconnect
        </Button>
      </div>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}
