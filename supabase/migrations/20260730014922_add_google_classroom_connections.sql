-- Stores the OAuth tokens needed to pull grades from a student's Google
-- Classroom account on their behalf. Separate from Supabase Auth's Google
-- login identity, which does not carry Classroom API scopes or a durable
-- refresh token.

create table if not exists public.google_classroom_connections (
  user_id uuid primary key references auth.users (id) on delete cascade,
  refresh_token text not null,
  access_token text,
  access_token_expires_at timestamptz,
  google_email text,
  connected_at timestamptz not null default now()
);

alter table public.google_classroom_connections enable row level security;

create policy "google_classroom_connections_select_own_authenticated"
  on public.google_classroom_connections
  for select to authenticated
  using (user_id = auth.uid());

create policy "google_classroom_connections_insert_own_authenticated"
  on public.google_classroom_connections
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "google_classroom_connections_update_own_authenticated"
  on public.google_classroom_connections
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "google_classroom_connections_delete_own_authenticated"
  on public.google_classroom_connections
  for delete to authenticated
  using (user_id = auth.uid());
