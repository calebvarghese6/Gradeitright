import type Stripe from "stripe";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { resyncSubscriptionFromStripe } from "~/lib/stripe/actions";
import { listAllStripeSubscriptions } from "~/lib/stripe/queries";
import { fetchAdminSubscriptionOverview } from "~/lib/supabase/queries";
import { createClient } from "~/lib/supabase/server";

type Drift = "missing" | "status_drift" | "ok";

const DRIFT_ORDER: Record<Drift, number> = {
  missing: 0,
  status_drift: 1,
  ok: 2,
};

const DRIFT_BADGE: Record<
  Drift,
  { label: string; variant: "destructive" | "warning" | "secondary" }
> = {
  missing: { label: "No DB row", variant: "destructive" },
  status_drift: { label: "Status drift", variant: "warning" },
  ok: { label: "In sync", variant: "secondary" },
};

function customerInfo(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer,
) {
  if (typeof customer === "string") return { id: customer, email: null };
  return { id: customer.id, email: customer.deleted ? null : customer.email };
}

function formatDate(value: string | number | null) {
  if (value == null) return "—";
  const date =
    typeof value === "number" ? new Date(value * 1000) : new Date(value);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function AdminBillingPage() {
  const supabase = await createClient();
  const [dbRows, stripeSubs] = await Promise.all([
    fetchAdminSubscriptionOverview(supabase),
    listAllStripeSubscriptions(),
  ]);

  const dbByCustomer = new Map(
    dbRows.map((row) => [row.stripe_customer_id, row]),
  );

  const reconciled = stripeSubs
    .map((sub) => {
      const { id: customerId, email: stripeEmail } = customerInfo(sub.customer);
      const dbRow = dbByCustomer.get(customerId);
      const drift: Drift = !dbRow
        ? "missing"
        : dbRow.status !== sub.status ||
            dbRow.cancel_at_period_end !== sub.cancel_at_period_end
          ? "status_drift"
          : "ok";

      return {
        sub,
        customerId,
        email: dbRow?.email ?? stripeEmail,
        dbRow,
        drift,
      };
    })
    .sort((a, b) => DRIFT_ORDER[a.drift] - DRIFT_ORDER[b.drift]);

  const problemCount = reconciled.filter((r) => r.drift !== "ok").length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Billing reconciliation
        </h1>
        <p className="text-sm text-muted-foreground">
          Every Stripe subscription cross-checked against our subscriptions
          table —{" "}
          {problemCount > 0
            ? `${problemCount} need${problemCount === 1 ? "s" : ""} attention.`
            : "everything is in sync."}
        </p>
      </div>

      {reconciled.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No Stripe subscriptions found.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {reconciled.map(({ sub, customerId, email, dbRow, drift }) => (
            <Card key={sub.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
                <div>
                  <CardTitle className="text-base font-semibold">
                    {email ?? customerId}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {customerId} · created {formatDate(sub.created)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    stripe: {sub.status}
                    {sub.cancel_at_period_end ? " (cancels at period end)" : ""}
                  </Badge>
                  {dbRow && (
                    <Badge variant="outline">
                      db: {dbRow.status}
                      {dbRow.cancel_at_period_end
                        ? " (cancels at period end)"
                        : ""}
                    </Badge>
                  )}
                  <Badge variant={DRIFT_BADGE[drift].variant}>
                    {DRIFT_BADGE[drift].label}
                  </Badge>
                </div>
              </CardHeader>
              {drift !== "ok" && (
                <CardContent>
                  <form
                    action={resyncSubscriptionFromStripe.bind(null, customerId)}
                  >
                    <Button type="submit" size="sm" variant="outline">
                      Resync from Stripe
                    </Button>
                  </form>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
