// Popup logic: sign in, then pick a state (upgrade / not on IC / ready /
// done) and run the one-click sync against the active tab.
//
// The extension owns its Supabase session outright — it signs in here and
// refreshes here. It used to scrape the website's auth cookie instead, which
// meant the popup only worked if you happened to have gradeitright.com open
// and loaded in the right order.

const $ = (id) => document.getElementById(id);
const STATES = ["signed-out", "upgrade", "not-ic", "ready", "done"];
const show = (id) => {
  for (const s of STATES) $(s).classList.toggle("hidden", s !== id);
};
const toggle = (id, hidden) => $(id).classList.toggle("hidden", hidden);

let progressTimers = [];

wireStaticHandlers();
init();

// Returns a session with a usable access token, refreshing it first if it's
// close to expiring. Null means "sign in again" — either nothing is stored
// or the refresh token is no longer good.
async function loadSession() {
  const { session } = await chrome.storage.local.get("session");
  if (!session?.refreshToken) return null;

  const stillValid = session.expiresAt * 1000 > Date.now() + 60_000;
  if (stillValid) return session;

  const result = await apiRefresh(session.refreshToken);
  if (!result.ok) {
    // A network blip shouldn't wipe a session the user can still use later;
    // only a rejected refresh token means they're genuinely signed out.
    if (result.status === 401) await chrome.storage.local.remove("session");
    return null;
  }
  await chrome.storage.local.set({ session: result.data });
  return result.data;
}

async function init() {
  setBusy(true);
  const session = await loadSession();

  if (!session) {
    toggle("identity", true);
    toggle("nav", true);
    setBusy(false);
    show("signed-out");
    return;
  }

  showIdentity(session.email);
  toggle("nav", false);

  // Re-check entitlements on open so an upgrade (or a lapsed subscription)
  // takes effect without making the user sign in again.
  const status = await apiStatus(session.accessToken);
  let canSync = session.canSync;
  if (status.ok) {
    canSync = status.data.canSync;
    await chrome.storage.local.set({ session: { ...session, ...status.data } });
  } else if (status.status === 401) {
    await chrome.storage.local.remove("session");
    return init();
  }

  setBusy(false);

  if (!canSync) return show("upgrade");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/infinitecampus\.(com|org)/.test(tab?.url ?? "")) {
    return show("not-ic");
  }

  show("ready");
  $("sync").onclick = () => runSync(tab.id, session.accessToken);
}

function setBusy(busy) {
  toggle("loading", !busy);
  if (busy) for (const s of STATES) toggle(s, true);
}

function showIdentity(email) {
  toggle("identity", false);
  $("identity-email").textContent = email ?? "Unknown account";
  $("avatar").textContent = (email?.[0] ?? "?").toUpperCase();
}

function wireStaticHandlers() {
  $("login-form").addEventListener("submit", onLogin);

  $("nav-dashboard").onclick = () =>
    chrome.tabs.create({ url: `${APP_URL}/dashboard` });
  $("nav-ic").onclick = () =>
    chrome.tabs.create({
      url: "https://www.infinitecampus.com/audience/parents-students",
    });
  $("upgrade-cta").onclick = () =>
    chrome.tabs.create({ url: `${APP_URL}/settings/billing` });
  $("signup-link").onclick = () =>
    chrome.tabs.create({ url: `${APP_URL}/signup` });
  $("sign-out").onclick = async () => {
    await chrome.storage.local.remove("session");
    $("login-form").reset();
    init();
  };
}

async function onLogin(event) {
  event.preventDefault();
  const button = $("login-submit");
  const error = $("login-error");
  const email = $("email").value.trim();
  const password = $("password").value;

  button.disabled = true;
  button.textContent = "Signing in…";
  toggle("login-error", true);

  const result = await apiLogin(email, password);

  button.disabled = false;
  button.textContent = "Sign In";

  if (!result.ok) {
    error.textContent = result.message;
    toggle("login-error", false);
    return;
  }

  await chrome.storage.local.set({ session: result.data });
  $("login-form").reset();
  init();
}

// Purely cosmetic — nudges the bar forward on a fixed schedule so the user
// has something to watch, then snaps to 100% the moment the real request
// settles. Never reflects actual sync progress.
function setProgress(fraction) {
  // transform/scaleX instead of width — animating width triggers layout on
  // every frame, scaleX is compositor-only.
  $("progress-fill").style.transform = `scaleX(${fraction})`;
}

function startProgress() {
  toggle("progress", false);
  setProgress(0.06);
  progressTimers = [
    setTimeout(() => setProgress(0.35), 250),
    setTimeout(() => setProgress(0.65), 900),
    setTimeout(() => setProgress(0.85), 1800),
  ];
}

function finishProgress() {
  for (const t of progressTimers) clearTimeout(t);
  progressTimers = [];
  setProgress(1);
  setTimeout(() => {
    toggle("progress", true);
    setProgress(0);
  }, 400);
}

async function runSync(tabId, token) {
  const button = $("sync");
  const error = $("sync-error");
  button.disabled = true;
  button.textContent = "Syncing…";
  toggle("sync-error", true);
  startProgress();

  const fail = (message) => {
    finishProgress();
    error.textContent = message;
    toggle("sync-error", false);
    button.disabled = false;
    button.textContent = "Sync Now";
  };

  let data;
  try {
    // Inject in case the tab predates the extension install, then ask for grades.
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content-script-ic.js"],
    });
    data = await chrome.tabs.sendMessage(tabId, { type: "collect-grades" });
  } catch {
    return fail("Couldn't read this page. Reload the tab and try again.");
  }
  if (!data?.classes?.length) {
    return fail("No grades found on this page. Open your gradebook view.");
  }

  const result = await sendGrades(token, data.classes, data.selectedQuarter);
  if (!result.ok) {
    // The subscription lapsed since the popup opened — send them to the
    // upgrade state rather than showing a dead-end error under the button.
    if (result.error === "upgrade_required") {
      finishProgress();
      button.disabled = false;
      button.textContent = "Sync Now";
      return show("upgrade");
    }
    return fail(result.message);
  }

  finishProgress();
  const createdCount = result.classesCreated + result.assignmentsCreated;
  $("done-message").textContent =
    `Grades synced successfully — ${result.recordsUpdated} updated` +
    (createdCount
      ? `, ${createdCount} new item${createdCount === 1 ? "" : "s"} added`
      : "") +
    ". View your dashboard.";
  show("done");
}
