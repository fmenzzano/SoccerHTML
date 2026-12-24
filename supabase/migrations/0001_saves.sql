-- Uma carreira por conta. Cada pessoa só enxerga e altera a própria linha.
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  carreira jsonb not null check (pg_column_size(carreira) < 200000),
  mudou bigint not null
);
alter table public.saves enable row level security;
revoke all on public.saves from anon;
grant select, insert, update, delete on public.saves to authenticated;
create policy "le o proprio" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "cria o proprio" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "altera o proprio" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apaga o proprio" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);
