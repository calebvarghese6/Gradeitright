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
  background: "oklch(1 0 0)"
  foreground: "oklch(0.19 0.035 258)"
  paper: "oklch(0.97 0.014 85)"
  paper-foreground: "oklch(0.19 0.035 258)"
  muted: "oklch(0.967 0.005 258)"
  muted-foreground: "oklch(0.5 0.03 258)"
  border: "oklch(0.9 0.012 258)"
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

This system is scoped to the public marketing surface (the landing page, its shared nav and footer). The authenticated product — dashboard, settings, AI assistant — keeps its existing Inter-only, softer-shadow visual language untouched; the two are meant to feel like the same brand at different registers, not identical skins.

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
- **Don't** let the marketing surface's display font, pill buttons, or hard-shadow system leak into the authenticated dashboard — that surface keeps its existing Inter-only, soft-shadow language.
- **Don't** invent testimonials, user counts, or ratings anywhere on this surface; there is no real evidence to cite yet.
