-- Fix "structure of query does not match function result type" (42804) in
-- admin_list_subscriptions, which made the admin billing page fail on every
-- load. auth.users.email is varchar(255) but the function declares email as
-- text, and RETURN QUERY requires an exact type match — same bug that
-- 20260714174736_fix_admin_overview_email_cast.sql fixed for
-- admin_list_users_with_classes. Only change: u.email -> u.email::text.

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
    u.email::text,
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
