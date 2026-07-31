import { TrendingUp } from "lucide-react";
import { Reveal } from "~/components/landing/reveal";

const classes = [
  {
    name: "AP Biology",
    current: 87,
    target: 90,
    needed: 96,
    detail: "Final Exam · 20%",
  },
  {
    name: "Algebra II",
    current: 94,
    target: 90,
    needed: null,
    detail: "On track",
  },
  {
    name: "World History",
    current: 78,
    target: 85,
    needed: 91,
    detail: "Unit 6 Essay · 15%",
  },
];

export function ProductShowcase() {
  return (
    <section className="border-b-2 border-foreground/10 bg-paper">
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-paper-foreground sm:text-4xl">
              Every class. <span className="text-primary">One number.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg text-paper-foreground/70">
              Add every class once. GradeItRight recalculates the second a grade
              changes, so you always know exactly where you stand and exactly
              what's left to do — no spreadsheet, no redoing the math.
            </p>
          </Reveal>
          <Reveal delay={150}>
            <div className="overflow-hidden rounded-2xl border-2 border-foreground/10 bg-card shadow-[8px_8px_0_0_var(--primary)]">
              <div className="flex items-center gap-1.5 border-b-2 border-foreground/10 bg-muted/60 px-4 py-3">
                <span className="size-2.5 rounded-full bg-destructive/60" />
                <span className="size-2.5 rounded-full bg-warning/60" />
                <span className="size-2.5 rounded-full bg-success/60" />
                <span className="ml-3 font-display text-xs font-semibold text-muted-foreground">
                  gradeitright.com/dashboard
                </span>
              </div>
              <ul className="divide-y-2 divide-foreground/10">
                {classes.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div>
                      <p className="font-display font-bold text-card-foreground">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.detail}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        <span className="tabular-nums">{c.current}%</span>{" "}
                        &rarr; target{" "}
                        <span className="tabular-nums">{c.target}%</span>
                      </p>
                      {c.needed ? (
                        <p className="flex items-center justify-end gap-1 font-display text-lg font-extrabold tabular-nums text-primary">
                          <TrendingUp className="size-4" />
                          {c.needed}%
                        </p>
                      ) : (
                        <p className="font-display text-lg font-extrabold text-success">
                          On track
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
