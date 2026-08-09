import { ExternalLink, Puzzle } from "lucide-react";
import Link from "next/link";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

const CHROME_STORE_URL =
  "https://chromewebstore.google.com/detail/alifjmnoafgpnfdenlcloobfkjlipgkf";

const STEPS = [
  {
    number: "01",
    text: 'Click "Add to Chrome" above and confirm the install.',
  },
  {
    number: "02",
    text: "Open the extension and sign in with your GradeItRight account.",
  },
  {
    number: "03",
    text: 'On Infinite Campus, click "Sync Now" in the popup — your grades land in GradeItRight instantly.',
  },
];

export default function ExtensionPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border-2 border-success/40 bg-success/15 text-success">
          <Puzzle className="size-5" />
        </span>
        <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
          GradeIt<span className="text-primary">Right</span> Sync
        </h1>
      </div>

      <p className="mt-4 text-sm text-muted-foreground sm:text-base">
        Auto Sync runs through this Chrome extension — it reads your grades from
        Infinite Campus and sends them here automatically, no manual entry. It
        only runs on a desktop browser. Canvas sync is on the way; Google
        Classroom connects directly from{" "}
        <Link
          href="/dashboard/sync"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Auto Sync settings
        </Link>{" "}
        and doesn&apos;t need the extension.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          asChild
          size="lg"
          variant="success"
          className="h-12 rounded-full border-2 border-success px-7 text-base font-semibold shadow-[4px_4px_0_0_var(--primary)] transition-all hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--primary)] active:translate-y-0 active:shadow-none"
        >
          <a href={CHROME_STORE_URL} target="_blank" rel="noopener noreferrer">
            Add to Chrome
            <ExternalLink className="size-4" />
          </a>
        </Button>
        <p className="text-sm text-muted-foreground">
          Free to install — syncing requires an Auto Sync plan.
        </p>
      </div>

      <Card className="mt-10">
        <CardHeader>
          <CardTitle className="text-base">How it works</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {STEPS.map((step) => (
            <div key={step.number} className="flex items-start gap-4">
              <span className="font-display text-2xl font-extrabold text-success/30">
                {step.number}
              </span>
              <p className="pt-1 text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Button asChild variant="ghost" className="mt-6">
        <Link href="/dashboard">Back to Dashboard</Link>
      </Button>
    </div>
  );
}
