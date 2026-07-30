import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "~/env";
import {
  applyClassesSync,
  classesPayloadSchema,
} from "~/lib/sync/apply-classes-sync";
import { checkSyncAllowed } from "~/lib/sync/gate";

// One-click sync endpoint for the GradeItRight Sync Chrome extension.
// Matches incoming Infinite Campus grades to the caller's existing classes
// and assignments by name; anything unrecognized is flagged for review,
// never auto-created.

// The popup runs on a chrome-extension:// origin, so responses need CORS
// headers for the browser to hand them to the extension.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

const payloadSchema = z.object({
  source: z.literal("infinite_campus"),
  // The term the student had highlighted in the IC UI when they synced —
  // this is authoritative for which quarter is "current" in GradeItRight.
  selectedQuarter: z.enum(["Q1", "Q2", "Q3", "Q4"]).optional(),
  classes: classesPayloadSchema,
});

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return json({ error: "Missing bearer token" }, 401);
  }

  // Scoped to the caller's token so every query runs under their RLS.
  const supabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(token);
  if (userError || !user) {
    return json({ error: "Invalid token" }, 401);
  }

  const gate = await checkSyncAllowed(supabase, user.id);
  if (!gate.allowed) {
    return json({ error: gate.error, message: gate.message }, gate.status);
  }

  let payload: z.infer<typeof payloadSchema>;
  try {
    payload = payloadSchema.parse(await request.json());
  } catch {
    return json({ error: "Invalid sync payload" }, 400);
  }

  // Diagnostic: the raw grade data exactly as the extension sent it, before
  // any matching, category creation, or grade math happens.
  console.log(
    "[extension-sync] raw payload received:",
    JSON.stringify(payload, null, 2),
  );

  let result: Awaited<ReturnType<typeof applyClassesSync>>;
  try {
    result = await applyClassesSync(
      supabase,
      user.id,
      payload.classes,
      payload.selectedQuarter,
    );
  } catch {
    return json({ error: "Sync failed" }, 500);
  }

  const syncedAt = new Date().toISOString();
  const { error: logError } = await supabase.from("syncs").insert({
    user_id: user.id,
    synced_at: syncedAt,
    source: payload.source,
    records_updated:
      result.recordsUpdated + result.classesCreated + result.assignmentsCreated,
  });
  if (logError) {
    return json({ error: "Sync failed" }, 500);
  }

  return json({
    success: true,
    syncedAt,
    recordsUpdated: result.recordsUpdated,
    classesCreated: result.classesCreated,
    assignmentsCreated: result.assignmentsCreated,
  });
}
