import { redirect } from "next/navigation";
import { FloatingAiChat } from "~/components/ai/floating-ai-chat";
import { DashboardSidebar } from "~/components/dashboard/dashboard-sidebar";
import {
  checkIsAdmin,
  fetchIsPremium,
  fetchOnboardingCompleted,
} from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

/**
 * IMPECCABLE DIRECTION CONTRACT
 * THESIS: the dashboard reads as a real analytics product — students see
 * where they stand at a glance — not a boring top-nav-plus-card-grid template.
 * OWN-WORLD: existing OKLCH navy/success/warning tokens, Inter only (no
 * marketing display face); Linear icon sidebar, Mercury-bordered numeric
 * cards, Stripe-dense tables, PostHog gridlined trend lines, Notion hierarchy,
 * Vercel spacing, Supabase-sectioned settings, Plausible analytics layout.
 * STORY: open the dashboard, see standing across every class (stat row),
 * then per-class trend + exactly what's needed on what's left.
 * FIRST VIEWPORT: sidebar (wordmark, icon+label nav, user row) + page header,
 * stat row, class card grid (tabs, current/target, trend chart, callout).
 * FORM: brief-pinned synthesis of 8 named references; concept-roll skipped
 * per "the brief wins" — this contract is the recorded commitment instead.
 * FINISH: unreviewed and undocumented is unfinished; this build ends with
 * the finish review, the verdict, and DESIGN.md.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [isAdmin, onboardingCompleted, isPremium] = await Promise.all([
    checkIsAdmin(supabase, user.id),
    fetchOnboardingCompleted(supabase, user.id),
    fetchIsPremium(supabase, user.id),
  ]);

  if (!onboardingCompleted) {
    redirect("/onboarding");
  }

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden md:flex-row">
        <DashboardSidebar user={user} isAdmin={isAdmin} isPremium={isPremium} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      {isPremium && <FloatingAiChat />}
    </>
  );
}
