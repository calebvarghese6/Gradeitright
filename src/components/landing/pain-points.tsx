import { Bot, Dices, TimerOff } from "lucide-react";
import { Reveal } from "~/components/landing/reveal";

const painPoints = [
  {
    icon: Bot,
    text: "Spent hours on ChatGPT trying to calculate your grade — and got the wrong answer.",
  },
  {
    icon: TimerOff,
    text: "Didn't know your grade until it was too late to fix it.",
  },
  {
    icon: Dices,
    text: "Guessed what you needed on the final. Guessed wrong.",
  },
];

export function PainPoints() {
  return (
    <section className="border-b-2 border-foreground/10 bg-paper">
      <div className="mx-auto max-w-4xl px-6 py-24 md:py-32">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-paper-foreground sm:text-4xl">
            Sound familiar?
          </h2>
        </Reveal>
        <div className="mt-10 flex flex-col">
          {painPoints.map((point, i) => (
            <Reveal key={point.text} delay={i * 100}>
              <div className="flex items-start gap-5 border-t-2 border-foreground/10 py-7 first:border-t-0 md:items-center">
                <point.icon className="mt-1 size-7 shrink-0 text-primary md:mt-0" />
                <p className="font-display text-xl leading-snug font-semibold text-paper-foreground sm:text-2xl">
                  {point.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={300}>
          <p className="mt-10 font-display text-2xl font-extrabold text-primary sm:text-3xl">
            There's a faster way.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
