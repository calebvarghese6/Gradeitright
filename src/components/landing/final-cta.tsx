import Link from "next/link";
import { Reveal } from "~/components/landing/reveal";
import { Button } from "~/components/ui/button";

export function FinalCta() {
  return (
    <section id="get-started" className="bg-primary">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-7 px-6 py-28 text-center">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-primary-foreground sm:text-5xl">
            Stop guessing. <span className="text-success">Start knowing.</span>
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <Button
            asChild
            size="lg"
            className="h-12 rounded-full border-2 border-primary-foreground bg-primary-foreground px-8 text-base font-semibold text-primary shadow-[4px_4px_0_0_var(--success)] transition-all hover:-translate-y-0.5 hover:bg-primary-foreground hover:shadow-[6px_6px_0_0_var(--success)] active:translate-y-0 active:shadow-none"
          >
            <Link href="/signup">Get Started Free</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
