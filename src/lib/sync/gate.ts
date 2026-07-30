import type { SupabaseClient } from "@supabase/supabase-js";
import { checkIsAdmin } from "~/lib/supabase/queries";

const RATE_LIMIT_MS = 60 * 60 * 1000;

export type SyncGateResult =
  | { allowed: true }
  | { allowed: false; status: number; error: string; message: string };

// Shared gate for every auto-sync source: admins bypass entirely, everyone
// else needs premium and is limited to one sync per hour (across all
// sources — a Google Classroom sync counts against the same hourly budget
// as an Infinite Campus sync).
export async function checkSyncAllowed(
  supabase: SupabaseClient,
  userId: string,
): Promise<SyncGateResult> {
  const isAdmin = await checkIsAdmin(supabase, userId);
  if (isAdmin) return { allowed: true };

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_premium")
    .eq("user_id", userId)
    .maybeSingle();

  if (!profile?.is_premium) {
    return {
      allowed: false,
      status: 403,
      error: "upgrade_required",
      message:
        "Auto-sync is a premium feature. Upgrade your GradeItRight plan to enable it.",
    };
  }

  const { data: lastSync } = await supabase
    .from("syncs")
    .select("synced_at")
    .eq("user_id", userId)
    .order("synced_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (
    lastSync &&
    Date.now() - new Date(lastSync.synced_at).getTime() < RATE_LIMIT_MS
  ) {
    return {
      allowed: false,
      status: 429,
      error: "rate_limited",
      message: "Sync is limited to once per hour. Try again later.",
    };
  }

  return { allowed: true };
}
