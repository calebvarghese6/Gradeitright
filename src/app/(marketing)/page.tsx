/**
 * DIRECTION CONTRACT — landing page redesign (2026-07-30)
 * THESIS: one exact number beats vibes — replace grade-guessing anxiety
 * with confident, energetic graphic language, not enterprise navy-on-white.
 * OWN-WORLD: full-palette color-blocking (navy/green/amber + a warm paper
 * neutral) in solid flat fields; Bricolage Grotesque display type over the
 * existing Inter body copy; thick-bordered pill buttons with hard offset
 * shadows; hand-drawn circle annotations; a marquee ticker; an honest
 * comparison table replacing invented testimonials.
 * STORY: demonstrate the number immediately, agitate the old way, show the
 * mechanism, prove it with a real product demo + honest comparison (never
 * fake quotes), price it, answer objections, close with a persistent CTA.
 * FIRST VIEWPORT: navy hero — circled headline phrase + facts + CTA on the
 * left, a live-looking grade mockup on the right, ticker belt beneath.
 * FORM: user-pinned DTC-subscription-page grammar, translated to an edtech
 * study tool — brief-pinned direction, no concept tournament.
 * FINISH: unreviewed and undocumented is unfinished; this build ends with
 * the finish review, the verdict, and DESIGN.md.
 */

import { Comparison } from "~/components/landing/comparison";
import { Faq } from "~/components/landing/faq";
import { FinalCta } from "~/components/landing/final-cta";
import { Footer } from "~/components/landing/footer";
import { Hero } from "~/components/landing/hero";
import { HowItWorks } from "~/components/landing/how-it-works";
import { PainPoints } from "~/components/landing/pain-points";
import { Pricing } from "~/components/landing/pricing";
import { ProductShowcase } from "~/components/landing/product-showcase";
import { StickyCta } from "~/components/landing/sticky-cta";

export default function Home() {
  return (
    <main>
      <Hero />
      <PainPoints />
      <HowItWorks />
      <ProductShowcase />
      <Comparison />
      <Pricing />
      <Faq />
      <FinalCta />
      <Footer />
      <StickyCta />
    </main>
  );
}
