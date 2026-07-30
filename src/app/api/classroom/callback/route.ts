import { NextResponse } from "next/server";
import {
  CLASSROOM_OAUTH_STATE_COOKIE,
  exchangeCodeForTokens,
  fetchGoogleEmail,
} from "~/lib/google-classroom";
import { createClient } from "~/lib/supabase/server";

function redirectWithError(origin: string, message: string) {
  return NextResponse.redirect(
    `${origin}/dashboard/sync?classroomError=${encodeURIComponent(message)}`,
  );
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const providerError =
    searchParams.get("error_description") ?? searchParams.get("error");

  const stateCookie = request.headers
    .get("cookie")
    ?.split("; ")
    .find((c) => c.startsWith(`${CLASSROOM_OAUTH_STATE_COOKIE}=`))
    ?.slice(CLASSROOM_OAUTH_STATE_COOKIE.length + 1);

  if (providerError) {
    return redirectWithError(origin, providerError);
  }

  if (!code || !state || !stateCookie || state !== stateCookie) {
    return redirectWithError(
      origin,
      "Could not verify the Google sign-in request.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const redirectUri = new URL("/api/classroom/callback", origin).toString();

  let tokens: Awaited<ReturnType<typeof exchangeCodeForTokens>>;
  try {
    tokens = await exchangeCodeForTokens(code, redirectUri);
  } catch {
    return redirectWithError(origin, "Could not connect to Google Classroom.");
  }

  if (!tokens.refreshToken) {
    return redirectWithError(
      origin,
      "Google didn't grant offline access. Try connecting again.",
    );
  }

  const googleEmail = await fetchGoogleEmail(tokens.accessToken);

  const { error: upsertError } = await supabase
    .from("google_classroom_connections")
    .upsert({
      user_id: user.id,
      refresh_token: tokens.refreshToken,
      access_token: tokens.accessToken,
      access_token_expires_at: tokens.expiresAt,
      google_email: googleEmail,
      connected_at: new Date().toISOString(),
    });

  if (upsertError) {
    return redirectWithError(
      origin,
      "Could not save your Google Classroom connection.",
    );
  }

  const response = NextResponse.redirect(
    `${origin}/dashboard/sync?connected=google_classroom`,
  );
  response.cookies.delete(CLASSROOM_OAUTH_STATE_COOKIE);
  return response;
}
