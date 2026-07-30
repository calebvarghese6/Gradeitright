"use client";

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
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { deleteAccount } from "~/lib/supabase/actions";

const CONFIRM_PHRASE = "DELETE";

export function DeleteAccountDialog() {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    const result = await deleteAccount();

    if (result.error) {
      setError(result.error);
      setPending(false);
      return;
    }

    // Hard navigation, same reason as SignOutButton: the client Router Cache
    // can otherwise keep serving an already-rendered signed-in payload.
    window.location.href = "/";
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setConfirmText("");
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="self-start border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          Delete account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This permanently deletes your classes, grades, sync connections, and
            subscription. There&apos;s no undo. Any active paid plan is canceled
            immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm-delete">
            Type <span className="font-semibold">{CONFIRM_PHRASE}</span> to
            confirm
          </Label>
          <Input
            id="confirm-delete"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={CONFIRM_PHRASE}
            autoComplete="off"
          />
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Keep my account
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="w-full"
            disabled={confirmText !== CONFIRM_PHRASE || pending}
            onClick={handleDelete}
          >
            {pending ? "Deleting…" : "Permanently delete account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
