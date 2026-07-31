import { Check, X } from "lucide-react";
import { Fragment } from "react";
import { Reveal } from "~/components/landing/reveal";
import { cn } from "~/lib/utils";

const columns = ["GradeItRight", "ChatGPT", "Spreadsheet", "Guessing"];

const rows: { label: string; values: (boolean | string)[] }[] = [
  {
    label: "Uses your real, current grades",
    values: [true, false, "manual entry", false],
  },
  {
    label: "Accounts for category weights",
    values: [true, "sometimes", true, false],
  },
  {
    label: "Updates when a grade changes",
    values: [true, false, false, false],
  },
  {
    label: "Every class, one place",
    values: [true, false, "manual entry", false],
  },
  {
    label: "Time to get your number",
    values: ["~3 min", "10–20 min", "20+ min", "instant, often wrong"],
  },
];

function Cell({
  value,
  highlighted,
}: {
  value: boolean | string;
  highlighted?: boolean;
}) {
  const base =
    "flex h-14 items-center justify-center rounded-xl border-2 px-3 text-center text-sm font-semibold sm:h-16";

  if (value === true) {
    return (
      <div
        className={cn(
          base,
          highlighted
            ? "border-success bg-success text-success-foreground"
            : "border-foreground/10 bg-card",
        )}
      >
        <Check className={cn("size-5", !highlighted && "text-success")} />
      </div>
    );
  }

  if (value === false) {
    return (
      <div className={cn(base, "border-foreground/10 bg-card")}>
        <X className="size-5 text-muted-foreground/40" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        base,
        highlighted
          ? "border-success bg-success text-success-foreground"
          : "border-foreground/10 bg-card text-muted-foreground",
      )}
    >
      {value}
    </div>
  );
}

export function Comparison() {
  return (
    <section className="border-b-2 border-foreground/10">
      <div className="mx-auto max-w-5xl px-6 py-24 md:py-32">
        <Reveal>
          <h2 className="max-w-xl font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            GradeItRight vs. the old way
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-12 overflow-x-auto">
            <div className="grid min-w-[640px] grid-cols-[1.4fr_repeat(4,1fr)] gap-x-3 gap-y-3">
              <div />
              {columns.map((col) => (
                <p
                  key={col}
                  className="text-center font-display text-sm font-bold text-foreground"
                >
                  {col}
                </p>
              ))}
              {rows.map((row) => (
                <Fragment key={row.label}>
                  <p className="flex items-center pr-2 text-sm font-medium text-foreground">
                    {row.label}
                  </p>
                  {row.values.map((value, colIndex) => (
                    <Cell
                      key={columns[colIndex]}
                      value={value}
                      highlighted={colIndex === 0}
                    />
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
