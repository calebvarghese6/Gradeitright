// Every network call the popup makes. All of them go to GradeItRight — the
// extension never talks to Supabase directly, so no API keys ship in here.
// Loaded by popup.html before popup.js.

const APP_URL = "https://www.gradeitright.com";

async function request(path, { method = "POST", body, token } = {}) {
  try {
    const response = await fetch(`${APP_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: data.error,
        message: data.message ?? data.error ?? "Something went wrong.",
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Couldn't reach GradeItRight. Check your connection.",
    };
  }
}

// biome-ignore lint/correctness/noUnusedVariables: called from popup.js
async function apiLogin(email, password) {
  return request("/api/extension-auth", {
    body: { action: "login", email, password },
  });
}

// biome-ignore lint/correctness/noUnusedVariables: called from popup.js
async function apiRefresh(refreshToken) {
  return request("/api/extension-auth", {
    body: { action: "refresh", refreshToken },
  });
}

// biome-ignore lint/correctness/noUnusedVariables: called from popup.js
async function apiStatus(token) {
  return request("/api/extension-auth", { method: "GET", token });
}

// biome-ignore lint/correctness/noUnusedVariables: called from popup.js
async function sendGrades(token, classes, selectedQuarter) {
  const result = await request("/api/extension-sync", {
    token,
    body: {
      source: "infinite_campus",
      classes,
      ...(selectedQuarter ? { selectedQuarter } : {}),
    },
  });
  if (!result.ok) return result;
  return {
    ok: true,
    recordsUpdated: result.data.recordsUpdated,
    classesCreated: result.data.classesCreated ?? 0,
    assignmentsCreated: result.data.assignmentsCreated ?? 0,
  };
}
