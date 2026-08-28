# GradeItRight Sync (Chrome Extension)

One-click sync of Infinite Campus grades into your GradeItRight dashboard.
No background worker, no scheduling — you open your gradebook, click Sync,
done.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Manifest V3 definition |
| `popup.html` / `popup.js` | Popup UI and its states (sign in / upgrade / not on IC / ready / synced) |
| `content-script-ic.js` | Reads grades from Infinite Campus's own portal JSON API, including weighted category breakdowns |
| `api.js` | Every network call: sign in, refresh, entitlement check, and the grade POST |

## Authentication

The extension holds its own Supabase session. You sign in inside the popup;
it stores the access and refresh tokens in `chrome.storage.local` and
refreshes them itself when they expire.

It talks only to `gradeitright.com` — `/api/extension-auth` proxies sign-in
and refresh to Supabase server-side, so no Supabase URL or anon key ships
inside the extension. That endpoint also returns `canSync`, which is how the
popup decides between the sync button and the upgrade prompt.

Earlier versions instead scraped the website's auth cookie out of an open
`gradeitright.com` tab. That coupled the extension to the website's session
and to page-load timing, and when it missed, the popup sat on "sign in"
forever with no way out. Signing in directly removes that whole class of
failure — and because it's a separate session, signing in on the extension
can't rotate the refresh token out from under the website.

## Premium gating

Sync requires premium (admins bypass). Enforcement is server-side in
`/api/extension-sync` via `checkSyncAllowed()`; the popup's upgrade screen is
only a UI convenience, so nothing is gained by editing the extension. Because
the gate lives on the server, changing the premium rules or the rate limit
needs **no extension update and no Chrome Web Store review**.

## Load the extension

1. Open `chrome://extensions` and enable **Developer mode** (top right).
2. Click **Load unpacked** and select this `extension/` folder.
3. After editing any file, click the reload icon (⟳) on the extension's card.

## Test it

1. Click the extension icon and sign in with your GradeItRight email and
   password. (To test against a local backend, point `APP_URL` in `api.js`
   at `http://localhost:3000` and reload the extension.)
2. Navigate to your Infinite Campus gradebook page (the view that shows
   assignments with scores like `45/50`).
3. Click the extension icon. You should see **"We found your Infinite Campus
   gradebook. Ready to sync your grades?"** — click **Sync Now**.

### Confirm the content script is reading grades

Open DevTools (F12) on the Infinite Campus tab and check the Console. On
sync you'll see a line like:

```
[GradeItRight] scraped [{ name: "Algebra II", assignments: [...] }]
```

If the array is empty, you're not on a page with visible grade tables.

### Verify the sync reached Supabase

Open your GradeItRight dashboard — matched assignments show their updated
scores, and any classes/assignments that didn't already exist are created
automatically. The popup reports how many were updated vs. newly added.
Each successful sync also writes a row to the `syncs` table.

Notes:
- Sync is rate limited to **once per hour** per user (server-side).
- Classes/assignments that don't match an existing one by name are
  **auto-created** — review them on your dashboard afterward, since scraped
  names may not always be exactly what you'd choose yourself.
- If Infinite Campus reports a class as using weighted categories (its
  gradebook actually calculates the grade from category weights, not just
  raw points), the class is created — or upgraded, if it already exists as
  points-based with no categories set up yet — as a **weighted** class, with
  matching categories and their weight percentages created automatically.
  Classes where IC's categories are just organizational labels (not actually
  used to compute the grade) stay points-based, matching how IC itself
  grades them.

## Before Chrome Web Store submission

- [x] Real icons in `icons/`.
- [x] `APP_URL` in `api.js` points to production.
- [x] Privacy policy published at `/privacy` (required in the Store's
  Privacy practices tab — link it there and disclose: personally
  identifiable information and authentication information collected).
- [x] Zip the contents of this folder (not the folder itself) and upload.
- [x] Register a Chrome Web Store developer account ($5 one-time fee) if
  you haven't already.
- [x] Fill out the listing: short description, full description, at least
  one screenshot (1280x800 or 640x400), category, single-purpose
  statement, and per-permission justifications (`activeTab`, `scripting`,
  `storage`, and the Infinite Campus `host_permissions`).

## Published

Live on the Chrome Web Store as "GradeItRight Sync"
(`alifjmnoafgpnfdenlcloobfkjlipgkf`). Install link:
https://chromewebstore.google.com/detail/alifjmnoafgpnfdenlcloobfkjlipgkf —
surfaced on the site at `/extension`.
