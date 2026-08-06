import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "~/components/dashboard/page-header";
import { AcademicInfoCard } from "~/components/settings/academic-info-card";
import { DeleteAccountDialog } from "~/components/settings/delete-account-dialog";
import { TargetGradesList } from "~/components/settings/target-grades-list";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  fetchClassesWithDetails,
  fetchEducationProfile,
  fetchIsPremium,
  fetchSubscription,
} from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

const STATUS_LABEL: Record<string, string> = {
  active: "Active",
  trialing: "Trial",
  past_due: "Past due",
  canceled: "Canceled",
  incomplete: "Incomplete",
  incomplete_expired: "Expired",
  unpaid: "Unpaid",
  paused: "Paused",
};

const SECTIONS = [
  { id: "account", label: "Account" },
  { id: "academic-info", label: "Academic info" },
  { id: "target-grades", label: "Target grades" },
  { id: "subscription", label: "Subscription" },
  { id: "danger-zone", label: "Danger zone" },
];

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [isPremium, subscription, classes, { educationLevel, termSystem }] =
    await Promise.all([
      fetchIsPremium(supabase, user.id),
      fetchSubscription(supabase, user.id),
      fetchClassesWithDetails(supabase),
      fetchEducationProfile(supabase, user.id),
    ]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-8 md:px-10 md:py-10">
      <PageHeader
        title="Settings"
        description="Manage your account, target grades, and subscription."
      />

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[160px_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="hidden lg:block">
          <div className="sticky top-8 flex flex-col gap-0.5">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {section.label}
              </a>
            ))}
          </div>
        </nav>

        <div className="flex max-w-2xl flex-col gap-6">
          <Card id="account" className="scroll-mt-8">
            <CardHeader>
              <CardTitle className="text-base">Account</CardTitle>
              <CardDescription>
                Your sign-in email and membership.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1 text-sm">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{user.email}</span>
              </div>
              {user.created_at && (
                <div className="flex flex-col gap-1 text-sm">
                  <span className="text-muted-foreground">Member since</span>
                  <span className="font-medium">
                    {new Date(user.created_at).toLocaleDateString()}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card id="academic-info" className="scroll-mt-8">
            <CardHeader>
              <CardTitle className="text-base">Academic info</CardTitle>
              <CardDescription>
                What level you&apos;re at and how your school year is split up.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AcademicInfoCard
                userId={user.id}
                initialEducationLevel={educationLevel}
                initialTermSystem={termSystem}
              />
            </CardContent>
          </Card>

          <Card id="target-grades" className="scroll-mt-8">
            <CardHeader>
              <CardTitle className="text-base">Target grades</CardTitle>
              <CardDescription>
                The grade you&apos;re aiming for in each class this term.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TargetGradesList classes={classes} termSystem={termSystem} />
            </CardContent>
          </Card>

          <Card id="subscription" className="scroll-mt-8">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-base">Subscription</CardTitle>
                <CardDescription>
                  Your current plan and billing.
                </CardDescription>
              </div>
              {subscription && (
                <Badge variant={isPremium ? "default" : "outline"}>
                  {STATUS_LABEL[subscription.status] ?? subscription.status}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                {isPremium
                  ? "You're on the Auto Sync plan — $3.99/mo."
                  : "You're on the free Manual Entry plan."}
              </p>
              <Button asChild variant="outline" className="self-start">
                <Link href="/settings/billing">Manage subscription →</Link>
              </Button>
            </CardContent>
          </Card>

          <Card id="danger-zone" className="scroll-mt-8 border-destructive/30">
            <CardHeader>
              <CardTitle className="text-base text-destructive">
                Danger zone
              </CardTitle>
              <CardDescription>
                Permanently delete your account and everything in it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteAccountDialog />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
