import { redirect } from "next/navigation";
import { DashboardContent } from "~/components/dashboard/dashboard-content";
import {
  fetchClassesWithDetails,
  fetchEducationProfile,
} from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [classes, { termSystem }] = await Promise.all([
    fetchClassesWithDetails(supabase),
    fetchEducationProfile(supabase, user.id),
  ]);

  return <DashboardContent initialClasses={classes} termSystem={termSystem} />;
}
