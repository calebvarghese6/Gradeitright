import { env } from "~/env";

// Thin fetch-based wrapper around the OAuth2 token endpoints and the three
// Classroom REST endpoints we need. The surface area is small enough that
// pulling in the full `googleapis` package isn't worth the weight.

export const CLASSROOM_OAUTH_STATE_COOKIE = "gc_oauth_state";

const SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.me.readonly",
  "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
];

export interface GoogleTokens {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: string;
}

export function getAuthorizationUrl(redirectUri: string, state: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.GOOGLE_CLASSROOM_CLIENT_ID);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES.join(" "));
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("state", state);
  return url.toString();
}

async function requestToken(
  body: Record<string, string>,
): Promise<GoogleTokens> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });

  if (!response.ok) {
    throw new Error(`Google token request failed: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresAt: new Date(Date.now() + data.expires_in * 1000).toISOString(),
  };
}

export function exchangeCodeForTokens(code: string, redirectUri: string) {
  return requestToken({
    client_id: env.GOOGLE_CLASSROOM_CLIENT_ID,
    client_secret: env.GOOGLE_CLASSROOM_CLIENT_SECRET,
    code,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
}

export function refreshAccessToken(refreshToken: string) {
  return requestToken({
    client_id: env.GOOGLE_CLASSROOM_CLIENT_ID,
    client_secret: env.GOOGLE_CLASSROOM_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
}

export async function fetchGoogleEmail(
  accessToken: string,
): Promise<string | null> {
  const response = await fetch(
    "https://www.googleapis.com/oauth2/v2/userinfo",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as { email?: string };
  return data.email ?? null;
}

interface GoogleCourse {
  id: string;
  name: string;
  courseState: string;
}

interface GoogleCourseWork {
  id: string;
  title: string;
  maxPoints?: number;
}

interface GoogleStudentSubmission {
  courseWorkId: string;
  state: string;
  assignedGrade?: number;
}

async function paginate<T>(
  url: URL,
  accessToken: string,
  itemsKey: string,
): Promise<T[]> {
  const items: T[] = [];
  let pageToken: string | undefined;

  do {
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      throw new Error(
        `Classroom API request failed (${url.pathname}): ${await response.text()}`,
      );
    }
    const data = (await response.json()) as Record<string, unknown>;
    items.push(...((data[itemsKey] as T[]) ?? []));
    pageToken = data.nextPageToken as string | undefined;
  } while (pageToken);

  return items;
}

export async function listCourses(
  accessToken: string,
): Promise<GoogleCourse[]> {
  const url = new URL("https://classroom.googleapis.com/v1/courses");
  url.searchParams.set("studentId", "me");
  url.searchParams.set("courseStates", "ACTIVE");
  url.searchParams.set("pageSize", "100");
  return paginate<GoogleCourse>(url, accessToken, "courses");
}

export async function listCourseWork(
  accessToken: string,
  courseId: string,
): Promise<GoogleCourseWork[]> {
  const url = new URL(
    `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork`,
  );
  url.searchParams.set("pageSize", "100");
  return paginate<GoogleCourseWork>(url, accessToken, "courseWork");
}

export async function listStudentSubmissions(
  accessToken: string,
  courseId: string,
): Promise<GoogleStudentSubmission[]> {
  // courseWorkId="-" fetches submissions across all coursework in the
  // course in one call instead of one request per assignment.
  const url = new URL(
    `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/-/studentSubmissions`,
  );
  url.searchParams.set("userId", "me");
  url.searchParams.set("pageSize", "100");
  return paginate<GoogleStudentSubmission>(
    url,
    accessToken,
    "studentSubmissions",
  );
}
