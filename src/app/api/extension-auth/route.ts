import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "~/env";
import { checkIsAdmin, fetchIsPremium } from "~/lib/supabase/queries";

// Auth for the GradeItRight Sync Chrome extension.
//
// The extension holds its own Supabase session rather than borrowing the
// website's cookie. Sessions created here are independent of the browser
// session, so signing in on the extension never rotates the refresh token
// behind the website (which would log the user out of the site), and the
// extension keeps working whether or not gradeitright.com is even open.
//
// Supabase credentials stay on the server: the extension only ever talks to
// this origin, so the anon key never ships inside the extension bundle.

// The popup runs on a chrome-extension:// origin, so responses need CORS
// headers for the browser to hand them to the extension.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("login"),
    email: z.string().email(),
    password: z.string().min(1),
  }),
  z.object({
    action: z.literal("refresh"),
    refreshToken: z.string().min(1),
  }),
]);

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

// Scoped to the caller's token when given one, so entitlement reads run
// under that user's RLS rather than with ambient privileges.
function anonClient(accessToken?: string) {
  return createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      ...(accessToken
        ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
        : {}),
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

// `is_premium` alone would lock admins out of their own testing, so mirror
// the sync gate's admin bypass here — the popup gates its UI on `canSync`.
async function entitlements(supabase: SupabaseClient, userId: string) {
  try {
    const [isAdmin, isPremium] = await Promise.all([
      checkIsAdmin(supabase, userId),
      fetchIsPremium(supabase, userId),
    ]);
    return { isAdmin, isPremium, canSync: isAdmin || isPremium };
  } catch {
    // A failed entitlement read must not read as "premium" — fall closed.
    return { isAdmin: false, isPremium: false, canSync: false };
  }
}

async function sessionResponse(session: Session) {
  const user = session.user;
  const supabase = anonClient(session.access_token);
  return json({
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    // Supabase returns seconds since epoch; the popup compares it that way.
    expiresAt: session.expires_at ?? 0,
    email: user?.email ?? null,
    ...(await entitlements(supabase, user.id)),
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

// Current entitlements for an already-stored access token. Lets the popup
// notice an upgrade (or an expired subscription) without a fresh sign-in.
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return json({ error: "missing_token" }, 401);

  const supabase = anonClient(token);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) return json({ error: "invalid_token" }, 401);

  return json({
    email: user.email ?? null,
    ...(await entitlements(supabase, user.id)),
  });
}

export async function POST(request: Request) {
  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  const supabase = anonClient();

  if (body.action === "refresh") {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: body.refreshToken,
    });
    if (error || !data.session) {
      return json(
        {
          error: "invalid_refresh_token",
          message: "Your session expired. Sign in again.",
        },
        401,
      );
    }
    return sessionResponse(data.session);
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });
  if (error || !data.session) {
    // Deliberately vague: don't let this endpoint be used to enumerate which
    // email addresses have GradeItRight accounts.
    return json(
      {
        error: "invalid_credentials",
        message: "That email and password didn't match an account.",
      },
      401,
    );
  }
  return sessionResponse(data.session);
}
