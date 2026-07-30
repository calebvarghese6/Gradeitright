import { BookOpen, GraduationCap, Palette, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleClassroomPanel } from "~/components/sync/google-classroom-panel";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  fetchGoogleClassroomConnection,
  fetchIsPremium,
  fetchLastSync,
} from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";
import { cn } from "~/lib/utils";

const SOURCE_LABEL: Record<string, string> = {
  infinite_campus: "Infinite Campus",
  google_classroom: "Google Classroom",
};

const PROVIDERS = [
  {
    key: "infinite_campus",
    name: "Infinite Campus",
    description:
      "Pull your grades in from Infinite Campus instead of entering them by hand. Auto Sync runs through our Chrome extension — install it once and it keeps your grades up to date in the background.",
    comingSoon: false,
    icon: GraduationCap,
    // Dark green background — white text/icon clears WCAG AA (~7:1).
    banner: "bg-green-800 text-white",
  },
  {
    key: "google_classroom",
    name: "Google Classroom",
    description:
      "Pull your grades in from Google Classroom instead of entering them by hand. Connect your Google account once, then sync whenever you want an update.",
    comingSoon: false,
    icon: BookOpen,
    // Lighter green background — black text/icon clears WCAG AA (~12:1);
    // white text on this shade fails contrast (~1.7:1).
    banner: "bg-green-400 text-black",
  },
  {
    key: "canvas",
    name: "Canvas",
    description:
      "Automatic sync with Canvas is on the way — for now, keep entering those grades manually.",
    comingSoon: true,
    icon: Palette,
    // Red background — white text/icon clears WCAG AA (~6.5:1).
    banner: "bg-red-700 text-white",
  },
] as const;

export default async function SyncPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; classroomError?: string }>;
}) {
  const { connected, classroomError } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const isPremium = await fetchIsPremium(supabase, user.id);

  if (!isPremium) {
    redirect("/settings/billing");
  }

  const [lastSync, googleConnection] = await Promise.all([
    fetchLastSync(supabase, user.id),
    fetchGoogleClassroomConnection(supabase, user.id),
  ]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Auto Sync</h1>
        <p className="text-sm text-muted-foreground">
          Choose where you want to pull grades in from instead of entering them
          by hand.
        </p>
      </div>

      {connected === "google_classroom" && (
        <p className="rounded-md border border-success/40 bg-success/10 px-4 py-3 text-sm text-success">
          Google Classroom connected. Click &quot;Sync now&quot; below to pull
          in your grades.
        </p>
      )}

      {classroomError && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {classroomError}
        </p>
      )}

      {lastSync ? (
        <p className="text-sm text-muted-foreground">
          Last synced {new Date(lastSync.synced_at).toLocaleString()} from{" "}
          {SOURCE_LABEL[lastSync.source] ?? lastSync.source} (
          {lastSync.records_updated} assignment
          {lastSync.records_updated === 1 ? "" : "s"} updated).
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          You haven&apos;t synced yet — pick a source below to pull in your
          current grades.
        </p>
      )}

      <div className="flex flex-col gap-4">
        {PROVIDERS.map((provider) => (
          <Card key={provider.key} className="overflow-hidden py-0">
            <CardHeader
              className={cn(
                "flex flex-row items-center justify-between gap-4 space-y-0 px-6 py-4",
                provider.banner,
              )}
            >
              <div className="flex items-center gap-3">
                <provider.icon className="size-5 shrink-0" />
                <CardTitle className="text-base">{provider.name}</CardTitle>
              </div>
              {provider.comingSoon && (
                <Badge variant="warning">Coming soon</Badge>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-3 pt-4 pb-6">
              <p className="text-sm text-muted-foreground">
                {provider.description}
              </p>

              {provider.key === "infinite_campus" && (
                <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/15 px-3 py-2 text-xs font-medium text-warning-foreground sm:hidden">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    Infinite Campus Auto Sync isn&apos;t available on mobile —
                    it requires the Chrome extension on a desktop browser.
                  </span>
                </div>
              )}

              {provider.key === "google_classroom" ? (
                <GoogleClassroomPanel
                  connected={!!googleConnection}
                  connectedEmail={googleConnection?.google_email ?? null}
                />
              ) : provider.comingSoon ? (
                <Button variant="outline" disabled className="self-start">
                  Coming soon
                </Button>
              ) : (
                <Button asChild variant="success" className="self-start">
                  <Link href="/extension">Sync now</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
