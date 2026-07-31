# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

High school students tracking multiple classes at once who want to know where they stand and what they need going forward. (Inferred with strong evidence: prior landing copy's fake testimonials were attributed to "High School Student"; hero example class is "AP Biology"; pain points reference "the final.")

## Product Purpose

GradeItRight instantly calculates the exact score a student needs on every remaining assignment to hit a target grade, across every class, in under 3 minutes. It replaces manual math, spreadsheet guesswork, and unreliable ChatGPT calculations with a purpose-built tool.

## Positioning

Two things a generic calculator or chatbot can't truthfully match: (1) it can sync real grades directly from the school's actual gradebook instead of requiring manual data entry, and (2) it's purpose-built for target-grade math (weighted categories, solving for remaining assignments), which general-purpose AI gets wrong or is slow and tedious for.

## Operating Context

Students check this mid-semester and especially before high-stakes assignments/finals, tracking several classes at once, each with different grading weights/categories.

## Capabilities and Constraints

- Free forever tier: manual grade entry, instant calculation; requires creating a free account (no credit card) — every dashboard route redirects signed-out users to `/login`, so there is no no-login/guest path.
- Paid "Auto Sync" tier ($3.99/mo): automatic sync from Infinite Campus via a companion Chrome extension, plus up to 5 AI grade summaries/week. Canvas and Google Classroom sync are listed as "coming soon" in current public copy.
- Auto Sync / the Chrome extension is desktop-only — it can't run on a mobile browser.
- This redesign pass must preserve all existing factual pricing/feature claims verbatim (what's live vs. "coming soon"); only the visual/presentation layer is in scope.
- Out of scope for this work: authenticated dashboard, AI assistant widget, settings/billing — landing page UI only.

## Brand Commitments

- Name: "GradeItRight," wordmark rendered as "GradeIt" + a colored "Right."
- Existing OKLCH token system (navy primary, green success, amber warning, in `src/app/globals.css`) is the established brand palette. The redesign should push these tokens to a bolder, more distinctive visual treatment rather than replace the underlying brand colors.

## Evidence on Hand

No real testimonials, user counts, ratings, press, or case studies exist yet. The prior "SocialProof" section's three testimonials were fabricated (attributed to generic "High School Student") and are being removed. Future work must not invent replacement quotes, numbers, or review counts.

## Product Principles

1. Never fabricate proof — no invented testimonials, review counts, or user numbers; let the product mechanism itself carry persuasion.
2. Speed and precision are the core promise ("under 3 minutes," "the exact score") — the design should feel fast and precise, not generic.
3. Preserve existing factual product/pricing claims; this pass changes presentation, not facts.
4. Audience is teenage/student — bold and energetic is appropriate, but it still has to read as credible since it's involved in real academic decisions, not gimmicky.
