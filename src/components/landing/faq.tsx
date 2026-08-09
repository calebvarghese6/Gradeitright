import { Reveal } from "~/components/landing/reveal";

const faqs = [
  {
    q: "Is GradeItRight really free?",
    a: "Yes. Manual grade entry, instant calculations, and unlimited classes are free forever — just create a free account, no credit card required.",
  },
  {
    q: "How does Auto Sync work?",
    a: "For Infinite Campus, a companion Chrome extension reads your grades and sends them to GradeItRight automatically, so you never re-type a grade. Google Classroom connects directly with your Google account — no extension needed. Canvas support is coming soon.",
  },
  {
    q: "Does Auto Sync work on my phone?",
    a: "Google Classroom sync works anywhere. Infinite Campus sync needs the Chrome extension, so it's desktop-only for now — you can still enter grades manually from any device in the meantime.",
  },
  {
    q: "What do I get for $3.99/month?",
    a: "Automatic grade syncing plus up to 5 AI-generated grade summaries a week, on top of everything in the free plan.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel from Settings whenever you want — you'll keep Auto Sync until the end of your current billing period.",
  },
];

export function Faq() {
  return (
    <section className="border-b-2 border-foreground/10 bg-paper">
      <div className="mx-auto max-w-3xl px-6 py-24 md:py-32">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-paper-foreground sm:text-4xl">
            Questions, answered.
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-10 flex flex-col gap-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border-2 border-foreground/10 bg-card px-6 py-5 open:pb-6 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold text-card-foreground">
                  {item.q}
                  <span className="shrink-0 text-2xl leading-none text-primary transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
