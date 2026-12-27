-- Uma linha fixa, só de leitura. O jogo lê ao abrir o online, para o plano grátis ver que o projeto está em uso.
create table public.pulso (id int primary key check (id = 1));
insert into public.pulso values (1);
alter table public.pulso enable row level security;
revoke all on public.pulso from anon, authenticated;
grant select on public.pulso to anon, authenticated;
create policy "qualquer um lê" on public.pulso for select to anon, authenticated using (true);
