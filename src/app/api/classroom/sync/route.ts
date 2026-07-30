import { NextResponse } from "next/server";
import {
  listCourses,
  listCourseWork,
  listStudentSubmissions,
  refreshAccessToken,
} from "~/lib/google-classroom";
import { fetchGoogleClassroomConnection } from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";
import {
  applyClassesSync,
  type ClassSyncInput,
} from "~/lib/sync/apply-classes-sync";
import { checkSyncAllowed } from "~/lib/sync/gate";

// Server-initiated Classroom sync, triggered by the "Sync now" button on
// /dashboard/sync. Cookie-authenticated (same-origin dashboard action), so
// unlike extension-sync there's no bearer token or CORS to handle.
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const gate = await checkSyncAllowed(supabase, user.id);
  if (!gate.allowed) {
    return NextResponse.json(
      { error: gate.error, message: gate.message },
      { status: gate.status },
    );
  }

  const connection = await fetchGoogleClassroomConnection(supabase, user.id);
  if (!connection) {
    return NextResponse.json(
      {
        error: "not_connected",
        message: "Connect your Google Classroom account first.",
      },
      { status: 400 },
    );
  }

  let accessToken = connection.access_token;
  const expiresAt = connection.access_token_expires_at
    ? new Date(connection.access_token_expires_at).getTime()
    : 0;

  // 60s buffer so we don't start a sync with a token that expires mid-run.
  if (!accessToken || Date.now() > expiresAt - 60_000) {
    try {
      const refreshed = await refreshAccessToken(connection.refresh_token);
      accessToken = refreshed.accessToken;
      await supabase
        .from("google_classroom_connections")
        .update({
          access_token: refreshed.accessToken,
          access_token_expires_at: refreshed.expiresAt,
        })
        .eq("user_id", user.id);
    } catch {
      return NextResponse.json(
        {
          error: "reconnect_required",
          message:
            "Your Google Classroom connection expired. Reconnect to sync again.",
        },
        { status: 400 },
      );
    }
  }

  let classes: ClassSyncInput[];
  try {
    const courses = await listCourses(accessToken);
    classes = await Promise.all(
      courses.map(async (course) => {
        const [courseWork, submissions] = await Promise.all([
          listCourseWork(accessToken, course.id),
          listStudentSubmissions(accessToken, course.id),
        ]);

        const submissionByCourseWorkId = new Map(
          submissions.map((s) => [s.courseWorkId, s]),
        );

        const assignments = courseWork
          // CourseWork without a point value can't be represented in a
          // points-based tracker.
          .filter((cw) => typeof cw.maxPoints === "number")
          .map((cw) => {
            const submission = submissionByCourseWorkId.get(cw.id);
            const pointsEarned = submission?.assignedGrade ?? null;
            return {
              name: cw.title,
              pointsEarned,
              pointsPossible: cw.maxPoints as number,
              isRemaining: pointsEarned == null,
            };
          });

        return {
          name: course.name,
          gradingMode: "points" as const,
          assignments,
        };
      }),
    );
  } catch {
    return NextResponse.json(
      { error: "sync_failed", message: "Could not reach Google Classroom." },
      { status: 502 },
    );
  }

  let result: Awaited<ReturnType<typeof applyClassesSync>>;
  try {
    result = await applyClassesSync(supabase, user.id, classes);
  } catch {
    return NextResponse.json(
      { error: "sync_failed", message: "Sync failed." },
      { status: 500 },
    );
  }

  const syncedAt = new Date().toISOString();
  const { error: logError } = await supabase.from("syncs").insert({
    user_id: user.id,
    synced_at: syncedAt,
    source: "google_classroom",
    records_updated:
      result.recordsUpdated + result.classesCreated + result.assignmentsCreated,
  });
  if (logError) {
    return NextResponse.json(
      { error: "sync_failed", message: "Sync failed." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    syncedAt,
    recordsUpdated: result.recordsUpdated,
    classesCreated: result.classesCreated,
    assignmentsCreated: result.assignmentsCreated,
  });
}
