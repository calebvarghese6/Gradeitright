-- find_user_id_by_email did an exact-match lookup, but Stripe customer
-- emails preserve whatever casing was typed at checkout while auth.users
-- emails may differ in case — an exact match can silently miss a real user
-- and make the webhook's self-heal path no-op instead of fixing the row.
create or replace function public.find_user_id_by_email(target_email text)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from auth.users where lower(email) = lower(target_email) limit 1;
$$;
