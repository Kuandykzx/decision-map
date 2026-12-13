-- Таблица для всего содержимого карты: узлы, связи, разборы, сообщения чата.
-- Каждый пользователь видит и меняет только свои строки.
create table if not exists public.items (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  data jsonb not null,
  updated bigint not null
);
alter table public.items enable row level security;
create policy "own rows" on public.items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists items_user_idx on public.items(user_id);

-- Доступ к таблице для вошедших пользователей через API (нужно, если при создании проекта
-- не включён «Grant API access to new tables automatically»). Строки всё равно фильтрует RLS.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.items to authenticated;
