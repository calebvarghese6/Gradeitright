---
name: GradeItRight
description: A grade calculator that tells students the exact score they need to hit a target grade
colors:
  primary: "oklch(0.22 0.07 258)"
  primary-foreground: "oklch(0.99 0 0)"
  success: "oklch(0.72 0.17 152)"
  success-foreground: "oklch(0.19 0.035 258)"
  warning: "oklch(0.8 0.16 85)"
  warning-foreground: "oklch(0.19 0.035 258)"
  destructive: "oklch(0.577 0.245 27.325)"
  background: "oklch(1 0 0)"
  foreground: "oklch(0.19 0.035 258)"
  paper: "oklch(0.97 0.014 85)"
  paper-foreground: "oklch(0.19 0.035 258)"
  muted: "oklch(0.967 0.005 258)"
  muted-foreground: "oklch(0.5 0.03 258)"
  border: "oklch(0.9 0.012 258)"
  sidebar: "oklch(0.99 0.003 258)"
  sidebar-foreground: "oklch(0.19 0.035 258)"
  sidebar-border: "oklch(0.93 0.01 258)"
  sidebar-accent: "oklch(0.96 0.006 258)"
  sidebar-accent-foreground: "oklch(0.22 0.07 258)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontWeight: 800
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, sans-serif"
    fontWeight: 400
rounded:
  sm: "0.25rem"
  md: "0.375rem"
  lg: "0.5rem"
  xl: "0.75rem"
  2xl: "1.25rem"
  pill: "9999px"
spacing:
  section-x: "1.5rem"
  section-y: "6rem"
components:
  button-primary:
    backgroundColor: "{colors.primary-foreground}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "0.75rem 1.75rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-foreground}"
    textColor: "{colors.primary}"
---

# Design System: GradeItRight

## Overview

**Creative North Star: "The Confident Gradebook"**

GradeItRight's marketing surface trades the timid navy-on-white SaaS template for full-palette color-blocking borrowed from bold, direct-to-consumer subscription pages, then translated into the visual language of the audience it actually serves: high school students who live in Google Classroom, gradebook portals, and Discord, not enterprise dashboards. Sections commit to one solid field at a time — deep navy, warm paper, or plain white — rather than fading between tones. Type is heavy and confident (Bricolage Grotesque at display sizes), proof is a real product mockup and an honest mechanism comparison rather than a testimonial wall, and the one recurring signature device is a flat, zero-blur, colored offset shadow that makes the primary CTA and the product-preview cards feel liftable without ever going soft or glowing.

This system is scoped to the public marketing surface (the landing page, its shared nav and footer). The authenticated product — dashboard and settings — has its own, deliberately divergent visual language, documented in full below under **Design System: Authenticated App (Dashboard & Settings)**. The two are meant to feel like the same brand at different registers, not identical skins; where this section previously described the authenticated app as untouched, that claim is now stale by design — the dashboard/settings redesign is the subject of the section below.

**Key Characteristics:**
- Full-palette color-blocking: navy, paper, and white sections in sequence, never a gradient between them
- Bricolage Grotesque display type, scoped to marketing only, over the app-wide Inter body font
- Flat, hard-offset, brand-colored shadows as the only elevation device — no soft/blurred shadows
- Pill-shaped, thick-bordered primary buttons; every other surface uses the 2xl radius scale
- Proof by demonstration (product mockups, honest comparison tables) instead of testimonials or unverifiable numbers

## Colors

Three brand colors already existed as tokens (navy primary, green success, amber warning) but were underused on the marketing surface; this system puts all three to work as equal color-blocking partners, plus one new warm neutral for section variety.

### Primary
- **Deep Navy** (`oklch(0.22 0.07 258)`, token `--primary`): the hero and final-CTA section fields, the highlighted pricing plan, and the GradeItRight vs. old-way comparison's lead column. Used as a full-bleed section background, not just text/accents.

### Secondary
- **Signal Green** (`oklch(0.72 0.17 152)`, token `--success`): the marquee ticker's field color, the hard offset shadow under every primary CTA and showcase card, checkmarks, and "on track" states. Reads as "go / correct" throughout.

### Tertiary
- **Warm Amber** (`oklch(0.8 0.16 85)`, token `--warning`): reserved for small stamp-like badges (target-grade pill, "Most popular" accent) — used sparingly as a highlight, never as a section field.

### Neutral
- **Paper** (`oklch(0.97 0.014 85)`, token `--paper`, new): a warm off-white used to alternate section backgrounds against pure white, breaking up what was previously a flat `bg-muted/40` gray. Shares its hue family with Warm Amber.
- **Background / White** (`oklch(1 0 0)`): plain content sections and cards.
- **Foreground / Ink** (`oklch(0.19 0.035 258)`): body text and headings on light surfaces.
- **Border** (`oklch(0.9 0.012 258)` at low opacity, typically `border-foreground/10`): the 2px hairline that separates every section.

### Named Rules
**The One Field Per Section Rule.** Every section picks exactly one background — navy, paper, or white — as a solid field. No section blends two of these with a gradient; contrast between sections comes from sequencing solid fields, not from soft transitions within one.

## Typography

**Display Font:** Bricolage Grotesque (with sans-serif fallback), loaded via `next/font/google` and scoped to the `(marketing)` route group through the `--font-display` CSS variable — it never reaches the authenticated app.
**Body Font:** Inter (with sans-serif fallback), the existing app-wide font from the root layout.

**Character:** Bricolage Grotesque carries all display-scale moments — headlines, section titles, big numbers, the nav/footer wordmark — at heavy (bold/extrabold) weight with tight tracking, giving the marketing surface an energetic, slightly irregular voice against Inter's neutral, workhorse body text.

### Hierarchy
- **Display** (extrabold/800, `text-5xl`–`text-[4.25rem]`, `leading-[1.05]`): hero headline only.
- **Headline** (extrabold/800, `text-3xl`–`text-4xl`): section headings (Pain Points, How It Works, Pricing, FAQ, Comparison, Final CTA).
- **Title** (bold/700, `text-lg`–`text-xl`): card titles, step titles, FAQ questions, product-mockup class names.
- **Body** (regular/400, `text-base`–`text-lg`, Inter): paragraph copy; kept short (2–4 lines) rather than run to a strict measure.
- **Label** (semibold/600, `text-sm`, Inter): button labels, feature list items, table cells.

### Named Rules
**The Display-Is-Landing-Only Rule.** Bricolage Grotesque is applied only inside `(marketing)`, via a scoped CSS variable. Any new marketing page can use `font-display`; the dashboard, settings, and AI assistant keep Inter.

## Layout

Content sits in a `max-w-6xl` (72rem) container with `px-6` horizontal padding, consistent across every section. Vertical rhythm is `py-24` on mobile and `py-32` from `md:` up, applied per-section rather than as one global spacer. Sections are separated by a 2px hairline (`border-b-2 border-foreground/10`) instead of extra whitespace or shadows — the hairline plus the section's own solid-color field is what marks a new section, not a gap. The hero and final-CTA sections break the container pattern deliberately: their solid navy field runs full-bleed edge to edge before the centered `max-w-6xl` content. On narrow viewports, multi-column layouts (hero, product showcase, pricing) collapse to a single column; the comparison table instead scrolls horizontally inside its own container rather than reflowing, since its five columns don't compress.

## Elevation & Depth

The system is flat by default — cards and sections use a 2px border (`border-foreground/10`) rather than a shadow to read as a distinct surface. Depth is reserved for a small number of elements that should feel physically liftable: the primary CTA button, the hero's grade-preview card, the product-showcase mockup, and the highlighted pricing plan. Each of these gets a hard, zero-blur, fully-opaque offset shadow in a brand color, not a soft gray glow.

### Shadow Vocabulary
- **CTA lift** (`shadow-[4px_4px_0_0_var(--success)]`, growing to `6px 6px` on hover): every primary "Try It Free" / "Get Started Free" button, including the sticky CTA.
- **Showcase lift** (`shadow-[8px_8px_0_0_var(--success)]` or `var(--primary)`): the hero grade-preview card and the product-showcase dashboard mockup use green; the highlighted "Auto Sync" pricing card and product-showcase mockup use whichever brand color it isn't sitting on, so the shadow always reads as a deliberate accent, not a shadow of the card's own color.

### Named Rules
**The Hard-Shadow Rule.** A shadow is either a flat, brand-colored, zero-blur offset, or it doesn't exist. No soft/blurred/gray drop shadows anywhere on the marketing surface.

## Shapes

Two radius languages coexist on purpose. Primary calls-to-action (buttons that trigger sign-up) are always `rounded-full` pills with a 2px border in a contrasting color — they're meant to read as the one unmissable interactive shape on the page. Everything else — cards, the FAQ accordion, comparison-table cells, the product mockup — uses the `2xl` (1.25rem) step of the existing radius scale with a 2px border in `foreground/10`. Badges and the marquee's ticker chips stay `rounded-full` at small scale, echoing the CTA pill without competing with it.

### Named Rules
**The Pill-CTA Rule.** If it's the button someone clicks to start using the product, it's a pill with a visible border and a hard shadow. If it's a container (card, table cell, accordion item), it's `2xl`-radius with a hairline border and no shadow unless it's one of the specific showcase elements above.

## Components

### Buttons
- **Shape:** primary CTAs are `rounded-full` with a 2px border matching their own fill color; secondary/ghost buttons keep the base component's smaller `rounded-md`.
- **Primary:** white fill (`bg-primary-foreground`) with navy text on navy sections, paired with the green hard-offset shadow described above; height `h-12` for hero/final-CTA scale, `h-11` for in-card actions.
- **Hover / Focus:** `-translate-y-0.5` plus the shadow offset growing from 4px to 6px; focus ring is the existing component default (`ring-ring/50`).
- **Secondary / Outline:** unchanged from the base `Button` component (`variant="outline"` / `"ghost"`) — reserved for lower-emphasis actions like "Sign In" or the free-tier pricing card.

### Cards / Containers
- **Corner Style:** `2xl` (1.25rem).
- **Background:** `bg-card` (white) on paper/white sections; `bg-primary` for the one highlighted pricing card.
- **Shadow Strategy:** none by default; hard offset shadow only for the hero preview card, product-showcase mockup, and highlighted pricing card (see Elevation & Depth).
- **Border:** 2px, `border-foreground/10`.

### Comparison Table
A CSS grid (not a semantic `<table>`) of individually-rounded `2xl` cells, one per data point, so the lead "GradeItRight" column can be filled solid green while every other column stays outlined. Checkmarks and × marks carry the meaning; color is reinforcement, not the only signal.

### FAQ Accordion
Native `<details>`/`<summary>` — no JS state. Each item is a `2xl`-radius bordered card; the summary shows a `+` that rotates 45° to read as `×` when open. Chosen for zero-JS accessibility, not as a stylistic constraint — any future accordion on this surface should stay native `<details>` unless a real interaction requirement (e.g., only-one-open-at-a-time) forces a scripted version.

### Marquee Ticker
A solid `bg-success` band with bold uppercase Bricolage Grotesque text, scrolling via a duplicated-content CSS animation (`animate-marquee`, 32s linear, paused under `prefers-reduced-motion`). Carries real information (breadth of supported classes), not decoration — a screen-reader-only summary sentence stands in for the animated, `aria-hidden` visual.

### Navigation
White, `backdrop-blur-md`, sticky top bar with a 2px bottom hairline; wordmark in `font-display`. Signed-out state shows outline "Sign In" + pill "Sign Up"; signed-in state shows ghost "Dashboard" + sign-out. Unchanged in structure from the prior implementation — only type and button shape were restyled.

## Do's and Don'ts

### Do:
- **Do** color-block whole sections (`bg-primary`, `bg-paper`, `bg-background`) rather than tinting individual elements within a neutral section.
- **Do** reserve the hard offset shadow for the handful of elements per view that should feel liftable (primary CTA, hero/showcase cards, the highlighted pricing plan) — using it everywhere would erase the emphasis it's meant to create.
- **Do** keep Bricolage Grotesque to headlines, large numbers, and the nav/footer wordmark; body copy stays in Inter.
- **Do** use the 2px hairline (`border-foreground/10`) as the section-to-section rhythm device instead of extra whitespace or drop shadows.
- **Do** prove claims with real product mockups or honest mechanism comparisons instead of testimonials, review counts, or other social-proof numbers that can't be backed up.

### Don't:
- **Don't** use soft, blurred, or colored-glow shadows (e.g. `shadow-primary/20`) — elevation on this surface is flat-bordered or hard-offset only, never diffuse.
- **Don't** put a small uppercase "kicker" label above a section heading; promote the label into the heading itself.
- **Don't** use bounce/elastic easing (Tailwind's `animate-bounce` included) for motion — scroll or attention hints use smooth ease-in-out/ease-out easing (`animate-scroll-hint`, `cubic-bezier(0.65,0,0.35,1)`).
- **Don't** let the marketing surface's display font, pill buttons, or hard-shadow system leak into the authenticated dashboard — that surface has its own system, documented below.
- **Don't** invent testimonials, user counts, or ratings anywhere on this surface; there is no real evidence to cite yet.

---

# Design System: Authenticated App (Dashboard & Settings)

**Scope.** This section covers `src/app/dashboard/**` and `src/app/settings/**` and their shared components under `src/components/dashboard/**` and `src/components/settings/**` — the just-finished dashboard/settings redesign. It explicitly does **not** cover and must not be used to restyle: the `(marketing)` route group (documented above, unchanged), the onboarding flow (untouched, still its prior visual language), or `/admin` (untouched — it still uses the older `dashboard-navbar.tsx` top-nav pattern, deliberately left out of scope for this build). Where this section is silent on a dashboard-adjacent surface, that surface has not been redesigned and should not be assumed to follow these rules yet.

## Overview

**Creative North Star: "The Standings Desk"**

The authenticated app reads as a real analytics product, not a top-nav-plus-card-grid template: a persistent icon-labeled sidebar (Linear) frames the workspace, a stat row states standing across every class before any single class is opened (Plausible-style summary-then-detail), and each class card is its own small instrument panel — a segmented term-tab bar, a bordered current/target numeric readout with a trend delta (Mercury), a self-drawn gridlined trend line (PostHog), and dense, bordered assignment tables (Stripe). Settings keeps the same Inter/OKLCH materials but trades the sidebar-plus-cards rhythm for a sticky in-page section nav next to stacked, titled cards (Supabase). Nothing here introduces a new palette or a new font: the same navy/success/warning/destructive OKLCH tokens and the same Inter body face carry through from the rest of the app — what's new is arrangement, density, and a small set of dashboard-only surface tokens (`--sidebar*`) for the one new chrome element.

This is a deliberate, permanent divergence from the marketing surface's Bricolage Grotesque display type and hard-offset colored shadows: the authenticated app has no display font and no hard shadows anywhere. Its elevation is soft and standard (`shadow-sm`/`shadow-md`), its borders are hairline, and its one signature device is data density rendered legibly — dense tables and gridlined charts that stay readable at `text-xs`/`text-sm`, not decorative flourish.

**Key Characteristics:**
- Persistent icon+label sidebar (desktop) / Sheet drawer (mobile) as the one new piece of chrome, built on new `--sidebar*` tokens that reuse the existing OKLCH palette
- Stat-row-before-detail: a 4-tile summary row always precedes the per-class grid, never the reverse
- Mercury-bordered current/target numeric pairs with a trending-up/down delta badge, not a bare number
- A self-built SVG trend chart (no charting library) with gridlines, value labels, and a single pointer-tracked tooltip
- Stripe-dense bordered tables (header row + `divide-y` rows, `tabular-nums`) reused identically for assignments and settings' target-grades list
- Settings uses a sticky section nav + stacked titled cards instead of the sidebar/grid pattern; the Danger Zone card is the one deliberately alarmed exception, with a `border-destructive/30` border

## Colors

No new palette. This world reuses the app's existing navy/success/warning/destructive OKLCH tokens and adds one small new group — `--sidebar`, `--sidebar-foreground`, `--sidebar-border`, `--sidebar-accent`, `--sidebar-accent-foreground` — solely to give the persistent sidebar its own near-white (light mode) / near-black (dark mode) surface, distinct from `--card` and `--background`, so the sidebar reads as structural chrome rather than another content panel.

### Primary
- **Deep Navy** (`oklch(0.22 0.07 258)`, token `--primary`): active nav-link text/background tint (`--sidebar-accent-foreground`), avatar fill, wordmark accent ("GradeIt**Right**"), the neutral-state trend line.

### Secondary
- **Signal Green** (`oklch(0.72 0.17 152)`, token `--success`): "on track" status dots, positive trend-delta badges (`TrendingUp`), the completed-term tab's checkmark and letter-grade chip, green-status trend lines and card washes (`border-success/30 bg-success/5`).

### Tertiary
- **Warm Amber** (`oklch(0.8 0.16 85)`, token `--warning`): "needs attention" status dots and yellow-status cards/trend lines — a caution state between on-track green and missed-target red.

### Neutral
- **Sidebar Surface** (`oklch(0.99 0.003 258)` light / `oklch(0.15 0.022 258)` dark, tokens `--sidebar` / `--sidebar-foreground` / `--sidebar-border` / `--sidebar-accent` / `--sidebar-accent-foreground`): the persistent nav rail and its mobile Sheet drawer — the one place in the authenticated app with its own background token distinct from `--card`/`--background`.
- **Card / Background** (`oklch(1 0 0)` light / `oklch(0.2 0.03 258)` dark, token `--card`): stat tiles, class cards, settings cards, table containers.
- **Border** (`oklch(0.9 0.012 258)`, token `--border`): every table divider, card border, and hairline in this world — always a plain neutral border, never the marketing surface's `foreground/10` tint.
- **Destructive** (`oklch(0.577 0.245 27.325)`, token `--destructive`): missed-target status (solid `border-destructive/50 bg-destructive/15` wash — the one status card that gets a solid fill rather than a tint, on purpose, to read as unmistakably different), the Settings Danger Zone card border, negative trend deltas.

### Named Rules
**The Reused-Palette Rule.** This world adds exactly one new token group (`--sidebar*`) and zero new hues. Every status color, every accent, is one of the same navy/success/warning/destructive tokens the rest of the app already defines — the dashboard's redesign is a rearrangement of existing material, not a new brand.

## Typography

**Body Font:** Inter (with sans-serif fallback) — the only face in this world. `font-display` (Bricolage Grotesque) is scoped to `(marketing)` and never appears here, including in the sidebar wordmark, which uses Inter at `font-bold`.

**Character:** Restrained and numeric-forward. Inter carries everything from the sidebar wordmark down to table cells; the personality comes from scale and weight contrast (a `text-[1.75rem] font-semibold` grade readout next to `text-xs text-muted-foreground` labels) rather than from a second typeface.

### Hierarchy
- **Headline** (semibold/600, `text-2xl`, `tracking-tight`): page titles via the shared `PageHeader` component ("Your classes", "Settings").
- **Title** (semibold/600, base size): class card names, settings card titles (`CardTitle` at `text-base`).
- **Numeric Display** (semibold/600, `text-[1.75rem]`/`text-2xl`, `tabular-nums`): the current/target grade readout and the four stat-row tiles — the largest text in this world, always `tabular-nums` so digits don't shift width as values change.
- **Body** (regular/400, `text-sm`): descriptions, assignment names, table cells.
- **Label** (medium/500, `text-xs`, `text-muted-foreground`): stat-tile labels, table header rows, section-nav links.

### Named Rules
**The One Face, Weight-Led Rule.** Hierarchy in this world comes entirely from size, weight, and `tabular-nums`, never from a second font. Any new dashboard/settings surface stays Inter-only.

## Layout

The dashboard and settings pages each open in a `mx-auto flex w-full max-w-7xl` (dashboard) or `max-w-5xl` (settings) container with `px-6 py-8` mobile padding, widening to `px-10 py-10` at `md:`. A persistent sidebar (`w-60` fixed rail on `md:` and up, a `Sheet` slide-over below it) sits to the left of the scrollable main content, built as a `flex h-screen flex-col overflow-hidden md:flex-row` shell so only `<main>` scrolls, not the sidebar. Every page opens with the shared `PageHeader` component (title + optional description + right-aligned actions) before any content. The dashboard's stat row is a `grid grid-cols-2 lg:grid-cols-4` of four tiles, always positioned above the class-card grid, which itself runs `grid-cols-1 md:grid-cols-2 xl:grid-cols-3` with a `gap-5`. Settings instead pairs a `160px` sticky section nav (`lg:` and up only) with a `max-w-2xl` column of stacked cards in a `[160px_minmax(0,1fr)]` grid — a fundamentally different layout primitive from the dashboard's card grid, chosen because settings is a single linear read, not a set of parallel peer items.

## Elevation & Depth

Soft and restrained, the opposite of the marketing surface's hard offset shadows. Class cards use the base `Card` component's default `shadow-sm`, gaining `hover:shadow-md` as the only elevation change in this world. Stat tiles, table containers, and settings cards use a plain 1px border (`border-border`) with no shadow at rest. The chart's own hover tooltip uses `shadow-md` to lift off the chart canvas. There is no colored, hard-offset, or glowing shadow anywhere in this world — that vocabulary belongs exclusively to marketing.

### Named Rules
**The Soft-Shadow-Only Rule.** If it needs to lift, it lifts with the base component's `shadow-sm`/`shadow-md`/`hover:shadow-md`. Hard offset, colored, or zero-blur shadows are a marketing-only device and must not appear in the dashboard or settings.

## Shapes

One consistent radius language, distinct from marketing's two-tier system: sidebar nav items, stat tiles, table containers, and info callouts use `rounded-lg`/`rounded-xl` (0.5–0.75rem); the base `Card` component (class cards, settings cards) uses its own default `2xl` (1.25rem) radius, shared with the marketing surface's card radius since it's the same underlying component. Borders are always a plain 1px `border-border` hairline — never the marketing surface's 2px `foreground/10` border. There are no pill-shaped buttons or badges as a structural device here (badges use the base `Badge` component's small radius); the pill is a marketing-only shape.

## Components

### Sidebar Navigation
- **Style:** persistent `w-60` rail (desktop) on `--sidebar` background with a `--sidebar-border` right edge; collapses to a `Sheet` drawer (`w-72`, same tokens) behind a hamburger trigger below `md:`.
- **Structure:** wordmark header (`h-14`), icon+label nav list (`Home`/`RefreshCw`/`Sparkles`/`Settings`/`ShieldCheck`, `lucide-react`, `size-4`), bottom-pinned user row (avatar, truncated email, admin badge, sign-out) separated by a `--sidebar-border` top border.
- **States:** active link gets `bg-sidebar-accent text-sidebar-accent-foreground`; inactive links are `text-sidebar-foreground/65`, brightening to `hover:bg-sidebar-accent/60 hover:text-sidebar-foreground`. Nav membership is conditional: Sync/AI links only render for premium users, Admin only for admins.
- **Mobile:** a `h-14` top bar with wordmark + menu trigger replaces the rail entirely below `md:`; the Sheet reuses the same `NavList`/`UserRow` so mobile and desktop nav never drift apart.

### Page Header
- **Style:** shared `PageHeader` component — `text-2xl font-semibold` title, optional `text-sm text-muted-foreground` description, optional right-aligned actions slot (`sm:flex-row sm:items-end sm:justify-between`). Used identically across dashboard, settings, sync, AI, and billing pages so every top-level page opens the same way.

### Stat Row
- **Style:** four `rounded-xl border border-border bg-card px-4 py-3.5` tiles in a `grid-cols-2 lg:grid-cols-4`. Each tile pairs a small status dot (`size-1.5` rounded, colored by state) with an uppercase-weight `text-xs text-muted-foreground` label, then a `text-2xl font-semibold tabular-nums` value beneath. Always computed from live data (classes tracked / average grade / on track / needs attention), never placeholder copy.

### Class Card (signature component)
- **Corner Style:** `2xl` (base `Card` default), `overflow-hidden`.
- **Term Tab Bar:** a segmented control (`bg-muted/70 p-1` track) of pill-shaped tab buttons, one per term; the selected tab lifts onto a `bg-card shadow-sm` chip, completed terms show a checkmark + letter-grade chip in green.
- **Current/Target Readout:** two `text-[1.75rem] font-semibold tabular-nums` numbers side by side (current grade, muted-color target), separated by a `h-9 w-px bg-border` divider — the Mercury-style bordered numeric pairing named in the direction contract. A `DeltaBadge` (small `TrendingUp`/`TrendingDown` icon + signed percentage, green/red) sits next to the current number when there's a previous graded assignment to compare against.
- **Trend Chart:** the `GradeTrendChart` signature component (see below), embedded directly beneath the readout.
- **What-You-Need Callout:** a `rounded-lg border p-3` card, background/border tinted by status (`STATUS_CARD` map — tinted for green/yellow, solid-washed for red), showing the required-or-maximum score on what's left plus a randomized but state-stable message.
- **Assignment Tables:** expand/collapse via a chevron toggle; each table is the Stripe-dense pattern (see below).

### Grade Trend Chart (signature component)
- Self-built inline SVG, no charting dependency. Three horizontal gridlines (min/mid/max of an auto-centered domain, floored at a 20-point span so near-flat data doesn't look dramatic) each carry a `text-[9px]` value label at the left edge — the PostHog-style gridlined-trend-line reference from the direction contract.
- Line color and area-gradient fill are status-driven (`success`/`warning`/`destructive`/`primary` for the no-target state); the area fill fades from 22% to 0% opacity top to bottom.
- A single pointer-tracked hover state (nearest-point-by-x, not per-point hit targets) draws a dashed vertical guide and one tooltip; the tooltip flips to render below the point instead of above when the point is in the top 35% of the chart, so it never overlaps chart content above it.
- Below 2 data points, the chart renders a dashed-border empty state ("Add a couple more grades to see your trend") instead of an empty or broken SVG.

### Assignment / Target-Grade Tables
- **Style:** `overflow-hidden rounded-lg border border-border`; a `bg-muted/40` header row (`text-xs font-medium text-muted-foreground`) above `divide-y divide-border` rows; every numeric column is `tabular-nums`. This exact pattern is reused verbatim for class-card assignment tables and for Settings' `TargetGradesList` — one table language for the whole authenticated app, not two.
- **Rows:** denser padding than a default list (`py-1.5`, `px-3`); interactive rows (assignments editable via dialog) get `hover:bg-muted/40`; static/read-only rows (completed-term history) render the same visual shape without the hover affordance.
- **Empty state:** a centered dashed-border message, never a bare empty table.

### Settings Section Nav + Cards
- **Style:** a `lg:`-only sticky (`sticky top-8`) vertical list of anchor links (Account / Academic info / Target grades / Subscription / Danger zone) beside a `max-w-2xl` column of `Card`s, one per section, each with a `CardTitle`/`CardDescription` header — the Supabase-sectioned-settings reference from the direction contract.
- **Danger Zone exception:** the one card with a deliberately alarmed treatment — `border-destructive/30` border and `text-destructive` title — set apart from every other neutral-bordered settings card.

## Do's and Don'ts

### Do:
- **Do** keep the dashboard/settings world Inter-only and OKLCH-token-only; no display font, no new hues beyond the `--sidebar*` chrome group.
- **Do** put the 4-tile stat row above the class-card grid on the dashboard — standing-at-a-glance before per-class detail, never the reverse.
- **Do** reuse the exact bordered-table pattern (header row + `divide-y`, `tabular-nums`) for any new tabular data in this world, including in Settings, so tables don't fork into two visual languages.
- **Do** use soft `shadow-sm`/`hover:shadow-md` elevation and plain `border-border` hairlines for every card, tile, and table in this world.
- **Do** drive trend-chart and status-card color entirely from the shared green/yellow/red/neutral status vocabulary already used by the stat row and term tabs.

### Don't:
- **Don't** bring marketing's Bricolage Grotesque, pill buttons, or hard-offset colored shadows into the dashboard or settings — those are marketing-only devices, not app-wide options.
- **Don't** treat `/admin` as covered by this section — it still uses the older `dashboard-navbar.tsx` top-nav pattern and was deliberately left out of scope; don't restyle it against these rules without a dedicated pass.
- **Don't** add a charting library for new trend visualizations without deliberately revisiting the self-built SVG approach — it's the reference for gridlines, tooltip behavior, and empty-state handling in this world.
- **Don't** give the Danger Zone treatment (solid destructive border/title) to any card that isn't an irreversible, destructive action — its alarm reads correctly only because it's rare.
