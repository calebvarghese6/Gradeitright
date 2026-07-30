"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { stripe } from "~/lib/stripe/client";
import { createClient } from "~/lib/supabase/server";
import { serviceClient } from "~/lib/supabase/service";

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(`/login?message=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    redirect(`/signup?message=${encodeURIComponent(error.message)}`);
  }

  if (!data.session) {
    redirect(
      "/signup?type=success&message=Check your email to confirm your account",
    );
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
}

export type DeleteAccountResult = { error?: string };

// Permanently deletes the user's account. Every application table cascades
// off `auth.users` (classes, categories, assignments, target_grades,
// profiles, admins, syncs, subscriptions, google_classroom_connections, AI
// usage tables), so deleting the auth user alone fully cleans up their data.
// Called from a client onClick handler (not a <form action>), so it returns
// a result instead of redirecting — the caller does the hard navigation.
export async function deleteAccount(): Promise<DeleteAccountResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (subscription?.stripe_subscription_id) {
    try {
      await stripe.subscriptions.cancel(subscription.stripe_subscription_id);
    } catch {
      // Stripe's record may already be gone or out of sync — don't let a
      // stale subscription id block account deletion.
    }
  }

  const { error: deleteError } = await serviceClient().auth.admin.deleteUser(
    user.id,
  );

  if (deleteError) {
    return { error: "Could not delete your account. Please try again." };
  }

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return {};
}

export async function completeOnboarding() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await supabase
    .from("profiles")
    .update({ onboarding_completed: true })
    .eq("user_id", user.id);

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
