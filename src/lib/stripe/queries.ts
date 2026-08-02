import { stripe } from "~/lib/stripe/client";

export async function listAllStripeSubscriptions() {
  return stripe.subscriptions
    .list({ status: "all", limit: 100, expand: ["data.customer"] })
    .autoPagingToArray({ limit: 1000 });
}
