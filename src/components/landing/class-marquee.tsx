const CLASSES = [
  "Works for every class",
  "AP Biology",
  "Algebra II",
  "World History",
  "Chemistry",
  "Spanish III",
  "English Literature",
  "AP Calculus",
  "U.S. Government",
  "Physics",
];

const MARQUEE_ITEMS = [...CLASSES, ...CLASSES].map((label, i) => ({
  id: `${label}-${i}`,
  label,
}));

export function ClassMarquee() {
  return (
    <div className="relative overflow-hidden border-y-2 border-foreground/10 bg-success py-3">
      <p className="sr-only">
        Works for every class, including AP Biology, Algebra II, World History,
        Chemistry, Spanish III, English Literature, AP Calculus, U.S.
        Government, and Physics.
      </p>
      <div
        aria-hidden="true"
        className="flex w-max animate-marquee items-center"
      >
        {MARQUEE_ITEMS.map((item) => (
          <span
            key={item.id}
            className="flex shrink-0 items-center gap-3 pr-3 font-display text-sm font-bold tracking-wide text-success-foreground uppercase"
          >
            {item.label}
            <span className="text-success-foreground/40">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
