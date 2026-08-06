import { redirect } from "next/navigation";
import { AiSummaryPanel } from "~/components/ai/ai-summary-panel";
import { PageHeader } from "~/components/dashboard/page-header";
import { fetchIsPremium } from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

export default async function AiAssistantPage() {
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

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8 md:px-10 md:py-10">
      <PageHeader
        title="AI Assistant"
        description="Get a personalized read on what you need to hit your target grades. Need to ask something specific? The chat bubble in the corner is always ready."
      />

      <AiSummaryPanel />
    </div>
  );
}
