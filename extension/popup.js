// Popup logic: pick a state (signed out / not on IC / ready / done),
// show who's signed in, and run the one-click sync against the active tab.

const $ = (id) => document.getElementById(id);
const STATES = ["signed-out", "not-ic", "ready", "done"];
const show = (id) => {
  for (const s of STATES) $(s).classList.toggle("hidden", s !== id);
};

let progressTimers = [];

init();
wireNav();

async function init() {
  const { session } = await chrome.storage.local.get("session");
  const expired = (session?.expires_at ?? 0) * 1000 < Date.now() + 60_000;

  if (!session?.access_token || expired) {
    $("identity").classList.add("hidden");
    $("nav").classList.add("hidden");
    show("signed-out");
    return;
  }

  showIdentity(session.email);
  $("nav").classList.remove("hidden");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/infinitecampus\.(com|org)/.test(tab?.url ?? "")) {
    show("not-ic");
    return;
  }

  show("ready");
  document
    .getElementById("sync")
    .addEventListener("click", () => runSync(tab.id, session.access_token));
}

function showIdentity(email) {
  const identity = $("identity");
  identity.classList.remove("hidden");
  $("identity-email").textContent = email ?? "Unknown account";
  $("avatar").textContent = (email?.[0] ?? "?").toUpperCase();
}

function wireNav() {
  $("nav-dashboard").addEventListener("click", () =>
    chrome.tabs.create({ url: `${APP_URL}/dashboard` }),
  );
  $("nav-ic").addEventListener("click", () =>
    chrome.tabs.create({
      url: "https://www.infinitecampus.com/audience/parents-students",
    }),
  );
  $("sign-out").addEventListener("click", async () => {
    await chrome.storage.local.remove("session");
    init();
  });
  $("open-login").addEventListener("click", () =>
    // Opens the dashboard, not /login: a signed-in-on-web user lands there and
    // auth.js captures their session on load; a signed-out user gets bounced
    // to /login anyway.
    chrome.tabs.create({ url: `${APP_URL}/dashboard` }),
  );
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
  $("progress").classList.remove("hidden");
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
  const wrap = $("progress");
  setProgress(1);
  setTimeout(() => {
    wrap.classList.add("hidden");
    setProgress(0);
  }, 400);
}

async function runSync(tabId, token) {
  const button = $("sync");
  const error = $("sync-error");
  button.disabled = true;
  button.textContent = "Syncing…";
  error.classList.add("hidden");
  startProgress();

  const fail = (message) => {
    finishProgress();
    error.textContent = message;
    error.classList.remove("hidden");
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
  if (!result.ok) return fail(result.message);

  finishProgress();
  const createdCount = result.classesCreated + result.assignmentsCreated;
  $("done-message").textContent =
    `Grades synced successfully — ${result.recordsUpdated} updated` +
    (createdCount
      ? `, ${createdCount} new item${createdCount === 1 ? "" : "s"} added`
      : "") +
    ". View your dashboard.";
  show("done");
  $("identity").classList.remove("hidden");
}
