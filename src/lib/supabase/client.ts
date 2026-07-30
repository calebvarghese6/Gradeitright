import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "~/env";

export function createClient() {
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

// A long-idle dashboard tab can hold an expired access token — getSession()
// transparently refreshes it if a refresh token is still valid. Call this
// before a client-side write so an expired session surfaces as a clear
// message instead of a raw "row violates row-level security policy" error
// (PostgREST evaluates an expired/invalid JWT as the `anon` role, which has
// no write policies on these tables).
export async function ensureFreshSession(
  supabase: SupabaseClient,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return {
      ok: false,
      message:
        "Your session has expired. Please refresh the page and sign in again.",
    };
  }
  return { ok: true };
}
