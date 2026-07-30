import { NextResponse } from "next/server";
import {
  CLASSROOM_OAUTH_STATE_COOKIE,
  getAuthorizationUrl,
} from "~/lib/google-classroom";
import { createClient } from "~/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { origin } = new URL(request.url);
  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const state = crypto.randomUUID();
  const redirectUri = new URL("/api/classroom/callback", origin).toString();
  const response = NextResponse.redirect(
    getAuthorizationUrl(redirectUri, state),
  );

  response.cookies.set(CLASSROOM_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return response;
}
