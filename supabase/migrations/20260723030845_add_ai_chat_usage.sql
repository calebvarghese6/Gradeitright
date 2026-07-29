-- Rate-limit log for the AI chat assistant. The chatbot is capped at 10
-- messages/day per user (checked as a rolling 24h window in the API route,
-- same style as ai_summary_usage's rolling weekly window). Each row is one
-- user message sent to the assistant.
create table if not exists public.ai_chat_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists ai_chat_usage_user_id_created_at_idx
  on public.ai_chat_usage (user_id, created_at desc);

alter table public.ai_chat_usage enable row level security;

create policy "ai_chat_usage_select_own_authenticated" on public.ai_chat_usage
  for select to authenticated
  using (user_id = auth.uid());

create policy "ai_chat_usage_insert_own_authenticated" on public.ai_chat_usage
  for insert to authenticated
  with check (user_id = auth.uid());
