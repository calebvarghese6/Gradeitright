import { Reveal } from "~/components/landing/reveal";

const steps = [
  { number: "01", title: "Enter your classes and current grades" },
  { number: "02", title: "Set your target grade" },
  {
    number: "03",
    title: "See exactly what you need on every remaining assignment",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b-2 border-foreground/10">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal>
          <h2 className="max-w-2xl font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            From guessing to <span className="text-primary">knowing</span>, in
            three steps.
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {steps.map((step, i) => (
            <Reveal key={step.number} delay={i * 100}>
              <div className="relative flex flex-col gap-4">
                <span className="font-display text-6xl font-extrabold text-primary/15">
                  {step.number}
                </span>
                <p className="font-display text-xl font-bold tracking-tight text-foreground">
                  {step.title}
                </p>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-5 -right-8 hidden font-display text-3xl text-primary/25 sm:block"
                  >
                    →
                  </span>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
