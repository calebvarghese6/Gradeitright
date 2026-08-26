// Runs on GradeItRight pages. Mirrors the Supabase session cookie into
// chrome.storage so the popup can authenticate sync requests. The web app
// itself is untouched — this script only reads what login already set.
//
// This has to keep watching rather than read once. Signing in goes through a
// server action whose `redirect("/dashboard")` is a client-side RSC
// navigation, so no new document loads and a single read at document_idle
// misses the session that login just created. The web client also rotates the
// access token roughly hourly, and signing out clears the cookie — both need
// to reach storage or the popup ends up acting on a stale session.
(() => {
  const POLL_MS = 2000;
  let lastToken = null;
  let timer = null;

  // null  -> no session cookie present (signed out)
  // undefined -> cookie present but unreadable; caller should change nothing
  function readSession() {
    const chunks = document.cookie
      .split("; ")
      .map((c) => /^(sb-.+-auth-token(?:\.(\d+))?)=(.*)$/.exec(c))
      .filter(Boolean)
      .sort((a, b) => Number(a[2] ?? 0) - Number(b[2] ?? 0));
    if (chunks.length === 0) return null;

    try {
      let raw = decodeURIComponent(chunks.map((m) => m[3]).join(""));
      if (raw.startsWith("base64-")) {
        raw = atob(raw.slice(7).replace(/-/g, "+").replace(/_/g, "/"));
      }
      const session = JSON.parse(raw);
      if (!session.access_token) return undefined;
      return {
        access_token: session.access_token,
        expires_at: session.expires_at,
        email: session.user?.email,
      };
    } catch {
      // Unrecognized cookie format — treat as "can't tell", not "signed out",
      // so a Supabase storage-format change never wipes a working session.
      return undefined;
    }
  }

  function sync() {
    const session = readSession();
    if (session === undefined) return;

    const token = session?.access_token ?? null;
    if (token === lastToken) return;
    lastToken = token;

    try {
      if (session) chrome.storage.local.set({ session });
      else chrome.storage.local.remove("session");
    } catch {
      // Extension was reloaded or uninstalled out from under this page —
      // the context is dead, so stop polling instead of throwing every tick.
      clearInterval(timer);
    }
  }

  sync();
  timer = setInterval(sync, POLL_MS);
  // Catch up immediately when the tab comes back rather than waiting a tick.
  addEventListener("visibilitychange", sync);
  addEventListener("focus", sync);
  addEventListener("pageshow", sync);
})();
