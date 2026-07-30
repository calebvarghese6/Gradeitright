import Link from "next/link";
import { redirect } from "next/navigation";
import { DeleteAccountDialog } from "~/components/settings/delete-account-dialog";
import { TargetGradesList } from "~/components/settings/target-grades-list";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  fetchClassesWithDetails,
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

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [isPremium, subscription, classes] = await Promise.all([
    fetchIsPremium(supabase, user.id),
    fetchSubscription(supabase, user.id),
    fetchClassesWithDetails(supabase),
  ]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, target grades, and subscription.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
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
          <DeleteAccountDialog />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Target grades</CardTitle>
        </CardHeader>
        <CardContent>
          <TargetGradesList classes={classes} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="text-base">Subscription</CardTitle>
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
    </div>
  );
}
