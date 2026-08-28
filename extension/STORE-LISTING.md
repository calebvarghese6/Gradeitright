# Chrome Web Store submission — v1.2.0

Paste-ready copy for the listing. Two things changed in this version that
the review process cares about, so don't reuse the v1.1.0 answers:

1. The extension **now collects a password** (sign-in moved into the popup).
   The Privacy practices tab must disclose authentication information.
2. The extension **no longer requests access to `gradeitright.com`**. Any
   justification that mentioned that host must be removed, or review will
   flag a permission that isn't in the manifest.

Upload: `gradeitright-sync-1.2.0.zip` (repo root).

---

## Single purpose

Sync a student's own Infinite Campus grades into their GradeItRight
account so they can track their grades in one place.

## Permission justifications

**`activeTab`**
Reads the Infinite Campus gradebook page the user is actively viewing when
they click Sync. Nothing runs until the user clicks the extension icon.

**`scripting`**
Runs the grade-reading script on that Infinite Campus tab to collect the
user's own assignment scores and category weights.

**`storage`**
Stores the user's own GradeItRight login session (access and refresh
tokens) so they don't have to sign in every time they open the popup. No
third-party or browsing data is stored.

**Host permission — `https://*.infinitecampus.com/*`, `https://*.infinitecampus.org/*`**
Infinite Campus is the gradebook the extension reads from. Districts host
it on their own subdomains of these two domains, so a wildcard is required
to support students across different schools.

## Privacy practices

Data collected — tick:

- **Personally identifiable information** — email address, used to identify
  the user's GradeItRight account.
- **Authentication information** — the user's GradeItRight password, sent
  once to gradeitright.com to sign in. It is never stored; only the
  resulting session token is kept.

Also tick:

- Grades/coursework are transmitted to gradeitright.com, the user's own
  account on the developer's service.

Certifications — all three are true and must be checked:

- Not being sold to third parties.
- Used only for the single purpose above.
- Not used to determine creditworthiness or for lending.

Privacy policy URL: https://www.gradeitright.com/privacy

## Short description (132 char max)

Sync your Infinite Campus grades to GradeItRight in one click.

## What's new in 1.2.0

You now sign in directly in the extension. Previously it had to borrow
your session from an open gradeitright.com tab, which could leave the
popup stuck asking you to sign in. The extension also no longer needs
access to the GradeItRight website.
