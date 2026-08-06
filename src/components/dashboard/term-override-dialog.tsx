"use client";

import type * as React from "react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { createClient } from "~/lib/supabase/client";
import type { Term, TermSystemId } from "~/lib/supabase/types";
import { TERM_SYSTEMS } from "~/lib/terms";

const AUTO_VALUE = "auto";

export function TermOverrideDialog({
  trigger,
  classId,
  currentOverride,
  termSystem,
  onSaved,
}: {
  trigger: React.ReactNode;
  classId: string;
  currentOverride: Term | null;
  termSystem: TermSystemId;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string>(currentOverride ?? AUTO_VALUE);
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setSubmitting(true);
    const supabase = createClient();
    await supabase
      .from("classes")
      .update({
        current_term_override: value === AUTO_VALUE ? null : value,
      })
      .eq("id", classId);
    setSubmitting(false);
    setOpen(false);
    onSaved();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setValue(currentOverride ?? AUTO_VALUE);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change current term</DialogTitle>
          <DialogDescription>
            Auto-detect uses today's date. Override it if this class is ahead of
            or behind the typical school-year schedule.
          </DialogDescription>
        </DialogHeader>
        <Select value={value} onValueChange={setValue}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={AUTO_VALUE}>Auto-detect</SelectItem>
            {TERM_SYSTEMS[termSystem].terms.map((term) => (
              <SelectItem key={term} value={term}>
                {term}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DialogFooter>
          <Button onClick={handleSave} disabled={submitting}>
            {submitting ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
