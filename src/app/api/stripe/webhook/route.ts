import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { env } from "~/env";
import { stripe } from "~/lib/stripe/client";
import { subscriptionFields } from "~/lib/stripe/subscription-fields";
import { serviceClient } from "~/lib/supabase/service";

function customerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer,
) {
  return typeof customer === "string" ? customer : customer.id;
}

// Falls back to matching the app user by the Stripe customer's email when
// there's no client_reference_id (or no subscriptions row yet) to go on.
async function resolveUserId(
  explicitUserId: string | null,
  email: string | null,
): Promise<string | null> {
  if (explicitUserId) return explicitUserId;
  if (!email) return null;

  const { data, error } = await serviceClient().rpc("find_user_id_by_email", {
    target_email: email,
  });
  if (error) throw error;
  return data;
}

// Stripe does not guarantee webhook delivery order — customer.subscription.*
// can arrive before checkout.session.completed. This handler is what
// establishes the user_id<->customer_id link, so instead of guessing a
// status here, it fetches the subscription directly from Stripe: whichever
// event lands second self-heals to the true current state.
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (!session.customer) {
    console.error(`checkout.session.completed ${session.id} has no customer`);
    return;
  }

  const userId = await resolveUserId(
    session.client_reference_id,
    session.customer_details?.email ?? session.customer_email ?? null,
  );
  if (!userId) {
    console.error(
      `checkout.session.completed ${session.id}: could not resolve an app user`,
    );
    return;
  }

  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : (session.subscription?.id ?? null);

  const subscription = subscriptionId
    ? await stripe.subscriptions.retrieve(subscriptionId)
    : null;

  const { error } = await serviceClient()
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        stripe_customer_id: customerId(session.customer),
        ...(subscription
          ? subscriptionFields(subscription)
          : { stripe_subscription_id: null, status: "incomplete" }),
      },
      { onConflict: "user_id" },
    );
  if (error) throw error;
}

async function handleSubscriptionUpsert(subscription: Stripe.Subscription) {
  const custId = customerId(subscription.customer);

  const { data, error } = await serviceClient()
    .from("subscriptions")
    .update(subscriptionFields(subscription))
    .eq("stripe_customer_id", custId)
    .select("user_id");
  if (error) throw error;
  if (data.length > 0) return;

  // No row matched — checkout.session.completed hasn't landed yet (or never
  // will, e.g. it failed before this handler had error checking). Resolve
  // the user via the Stripe customer's email so this event finishes the job
  // instead of silently no-op'ing.
  const customer = await stripe.customers.retrieve(custId);
  const userId = await resolveUserId(
    null,
    customer.deleted ? null : customer.email,
  );
  if (!userId) {
    console.error(
      `${subscription.id} for customer ${custId} matched no subscriptions row and no app user by email`,
    );
    return;
  }

  const { error: insertError } = await serviceClient()
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        stripe_customer_id: custId,
        ...subscriptionFields(subscription),
      },
      { onConflict: "user_id" },
    );
  if (insertError) throw insertError;
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { error } = await serviceClient()
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_customer_id", customerId(subscription.customer));
  if (error) throw error;
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpsert(event.data.object);
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object);
        break;
      default:
        break;
    }
  } catch (error) {
    // Returning non-2xx tells Stripe to retry (with backoff, for several
    // days) instead of considering this event delivered. Previously this
    // handler always returned 200, so a failed write here was invisible and
    // permanent — Stripe never retried and nothing logged the failure.
    console.error(
      `Stripe webhook handler failed for ${event.type} (${event.id}):`,
      error,
    );
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
