import { redirect } from "next/navigation";
import { AiSummaryPanel } from "~/components/ai/ai-summary-panel";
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
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-sm text-muted-foreground">
          Get a personalized read on what you need to hit your target grades.
          Need to ask something specific? The chat bubble in the corner is
          always ready.
        </p>
      </div>

      <AiSummaryPanel />
    </div>
  );
}
