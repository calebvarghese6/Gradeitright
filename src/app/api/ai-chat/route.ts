import { createClient } from "@supabase/supabase-js";
import { streamText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "~/env";
import { buildGradeContext } from "~/lib/ai/grade-context";
import { AI_CHAT_SYSTEM_PROMPT, AI_MODEL } from "~/lib/ai/model";
import {
  checkIsAdmin,
  fetchClassesWithDetails,
  fetchEducationProfile,
} from "~/lib/supabase/queries";

const DAILY_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_HISTORY = 20;

const chatPayloadSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(MAX_HISTORY),
});

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : null;

  if (!token) {
    return NextResponse.json(
      { error: "Missing bearer token" },
      { status: 401 },
    );
  }

  // Client scoped to the caller's token so every query runs under their RLS.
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
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  // Admins bypass the premium gate and rate limit, same as /api/ai-summary.
  const isAdmin = await checkIsAdmin(supabase, user.id);

  if (!isAdmin) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_premium")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profile?.is_premium) {
      return NextResponse.json(
        {
          error: "upgrade_required",
          message:
            "The AI chat assistant is a premium feature. Upgrade your GradeItRight plan to enable it.",
        },
        { status: 403 },
      );
    }

    const dayAgo = new Date(Date.now() - DAY_MS).toISOString();
    const { count } = await supabase
      .from("ai_chat_usage")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", dayAgo);

    if ((count ?? 0) >= DAILY_LIMIT) {
      return NextResponse.json(
        {
          error: "rate_limited",
          message: `The AI assistant is limited to ${DAILY_LIMIT} messages per day. Try again later.`,
        },
        { status: 429 },
      );
    }
  }

  let payload: z.infer<typeof chatPayloadSchema>;
  try {
    payload = chatPayloadSchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Invalid chat payload" },
      { status: 400 },
    );
  }

  const [classes, { termSystem }] = await Promise.all([
    fetchClassesWithDetails(supabase),
    fetchEducationProfile(supabase, user.id),
  ]);
  const context = buildGradeContext(classes, termSystem, new Date());

  const { error: logError } = await supabase
    .from("ai_chat_usage")
    .insert({ user_id: user.id });

  if (logError) {
    return NextResponse.json({ error: "Failed to log usage" }, { status: 500 });
  }

  const system = context
    ? `${AI_CHAT_SYSTEM_PROMPT}\n\nHere is the student's current grade data:\n\n${context}`
    : `${AI_CHAT_SYSTEM_PROMPT}\n\nThe student hasn't added any classes yet — tell them to add a class and a target grade first so you can help.`;

  const result = streamText({
    model: AI_MODEL,
    system,
    messages: payload.messages,
  });

  return result.toTextStreamResponse();
}
