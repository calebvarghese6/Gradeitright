import { redirect } from "next/navigation";
import { PageHeader } from "~/components/dashboard/page-header";
import { WhatIfSimulator } from "~/components/what-if/what-if-simulator";
import {
  fetchClassesWithDetails,
  fetchEducationProfile,
} from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

export default async function WhatIfPage() {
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

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8 md:px-10 md:py-10">
      <PageHeader
        title="What-If"
        description="Drag a slider on anything you haven't turned in yet and watch your final grade update live."
      />

      <WhatIfSimulator classes={classes} termSystem={termSystem} />
    </div>
  );
}
