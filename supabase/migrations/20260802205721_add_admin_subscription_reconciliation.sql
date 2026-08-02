-- Support for detecting and repairing drift between Stripe and
-- public.subscriptions (e.g. a webhook write that silently failed).

-- Resolves an app user_id from an email address. Used by the webhook's
-- self-heal path and the admin resync action when a Stripe customer has no
-- matching subscriptions row yet (so we can't look the user up by
-- stripe_customer_id). Intentionally not granted to authenticated/anon: it
-- would let any signed-in user probe whether an email has an account.
create or replace function public.find_user_id_by_email(target_email text)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from auth.users where email = target_email limit 1;
$$;

revoke all on function public.find_user_id_by_email(text) from public;

-- Aggregated read of every subscriptions row plus the owning user's email,
-- for the admin billing/reconciliation view. Gated on admin membership
-- inside the function, same pattern as admin_list_users_with_classes.
create or replace function public.admin_list_subscriptions()
returns table (
  user_id uuid,
  email text,
  is_premium boolean,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text,
  price_id text,
  current_period_end timestamptz,
  cancel_at_period_end boolean,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.admins a where a.user_id = auth.uid()
  ) then
    raise exception 'not authorized';
  end if;

  return query
  select
    s.user_id,
    u.email,
    p.is_premium,
    s.stripe_customer_id,
    s.stripe_subscription_id,
    s.status,
    s.price_id,
    s.current_period_end,
    s.cancel_at_period_end,
    s.updated_at
  from public.subscriptions s
  join auth.users u on u.id = s.user_id
  left join public.profiles p on p.user_id = s.user_id
  order by s.updated_at desc;
end;
$$;

revoke all on function public.admin_list_subscriptions() from public;
grant execute on function public.admin_list_subscriptions() to authenticated;
