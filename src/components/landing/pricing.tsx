import { Check } from "lucide-react";
import Link from "next/link";
import { Reveal } from "~/components/landing/reveal";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

const plans = [
  {
    name: "Manual Entry",
    price: "$0",
    period: "forever",
    features: [
      "Enter grades manually",
      "Instant calculations",
      "All classes supported",
      "No credit card required",
    ],
    highlighted: false,
  },
  {
    name: "Auto Sync",
    price: "$3.99",
    period: "per month",
    features: [
      "Everything in free",
      "Automatic sync with Infinite Campus (desktop only)",
      "Canvas and Google Classroom sync coming soon",
      "Up to 5 AI grade summaries per week",
    ],
    highlighted: true,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="border-b-2 border-foreground/10">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <Reveal>
          <h2 className="text-center font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Free to start.{" "}
            <span className="text-primary">$3.99 to automate it.</span>
          </h2>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-3xl items-stretch gap-6 sm:grid-cols-2">
          {plans.map((plan, i) => (
            <Reveal key={plan.name} delay={i * 100} className="h-full">
              <div
                className={cn(
                  "relative flex h-full flex-col justify-between gap-6 rounded-2xl border-2 p-7 transition-all duration-300 hover:-translate-y-1",
                  plan.highlighted
                    ? "border-foreground/10 bg-primary text-primary-foreground shadow-[8px_8px_0_0_var(--success)]"
                    : "border-foreground/10 bg-card",
                )}
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3.5 left-7 bg-success font-display font-bold text-success-foreground">
                    Most popular
                  </Badge>
                )}
                <div>
                  <p
                    className={cn(
                      "text-sm font-medium",
                      plan.highlighted
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground",
                    )}
                  >
                    {plan.name}
                  </p>
                  <p className="mt-1 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-extrabold tracking-tight">
                      {plan.price}
                    </span>
                    <span
                      className={cn(
                        "text-sm",
                        plan.highlighted
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground",
                      )}
                    >
                      {plan.period}
                    </span>
                  </p>
                </div>
                <ul className="flex flex-col gap-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={plan.highlighted ? "default" : "outline"}
                  className={cn(
                    "h-11 rounded-full font-semibold",
                    plan.highlighted &&
                      "border-2 border-primary-foreground bg-primary-foreground text-primary hover:bg-primary-foreground",
                  )}
                >
                  <Link href="/signup">
                    {plan.highlighted
                      ? "Upgrade to Auto Sync"
                      : "Get Started Free"}
                  </Link>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
