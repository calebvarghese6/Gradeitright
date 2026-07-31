import Link from "next/link";
import { ClassMarquee } from "~/components/landing/class-marquee";
import { GradePreviewCard } from "~/components/landing/grade-preview-card";
import { Reveal } from "~/components/landing/reveal";
import { ScrollDownButton } from "~/components/landing/scroll-down-button";
import { Button } from "~/components/ui/button";

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-primary">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,color-mix(in_oklch,var(--primary-foreground)_12%,transparent),transparent)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 py-24 md:py-32 lg:grid-cols-2">
        <Reveal>
          <div className="flex flex-col items-start gap-7">
            <h1 className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight text-primary-foreground sm:text-6xl lg:text-[4.25rem]">
              Know exactly what you need to pass.
            </h1>
            <p className="max-w-lg text-lg text-primary-foreground/75">
              GradeItRight tells you the exact score you need on every remaining
              assignment to hit your target grade — across every class, in under
              3 minutes.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full border-2 border-primary-foreground bg-primary-foreground px-7 text-base font-semibold text-primary shadow-[4px_4px_0_0_var(--success)] transition-all hover:-translate-y-0.5 hover:bg-primary-foreground hover:shadow-[6px_6px_0_0_var(--success)] active:translate-y-0 active:shadow-none"
              >
                <Link href="/signup">Try It Free</Link>
              </Button>
              <p className="text-sm text-primary-foreground/60">
                Free forever for manual entry · no credit card required
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={150} className="flex justify-center lg:justify-end">
          <GradePreviewCard />
        </Reveal>
      </div>
      <div className="relative flex justify-center pb-8">
        <ScrollDownButton />
      </div>
      <ClassMarquee />
    </section>
  );
}
