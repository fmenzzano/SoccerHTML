-- Nome de usuário único. Sem conta, quem prova que o nome é seu é o segredo guardado no aparelho; aqui fica só o resumo dele.
create table public.nomes (
  chave text primary key,
  nome text not null,
  segredo bytea not null unique,
  user_id uuid unique references auth.users (id) on delete cascade,
  criado timestamptz not null default now()
);
alter table public.nomes enable row level security;
-- Ninguém lê nem escreve direto: só pelas duas funções abaixo.
revoke all on public.nomes from anon, authenticated;

-- "Zé Gol", "ze.gol" e "ZEGOL" são o mesmo nome.
create function public.chave_do_nome(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(translate(lower(p), 'áàâãäåéèêëíìîïóòôõöúùûüçñ', 'aaaaaaeeeeiiiiooooouuuucn'), '[^a-z0-9]', '', 'g')
$$;
revoke all on function public.chave_do_nome(text) from public, anon, authenticated;

create function public.reservar_nome(p_nome text, p_segredo text) returns text language plpgsql security definer set search_path = '' as $$
declare n text := btrim(regexp_replace(p_nome, '\s+', ' ', 'g')); k text := public.chave_do_nome(p_nome); s bytea;
begin
  if n is null or char_length(n) not between 3 and 16 or n !~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ._-]+$' or char_length(k) < 3 or p_segredo is null or char_length(p_segredo) not between 24 and 64 then return 'invalido'; end if;
  s := sha256(convert_to(p_segredo, 'UTF8'));
  if exists (select 1 from public.nomes where chave = k and segredo <> s) then return 'ocupado'; end if;
  -- Um nome por aparelho: trocar solta o antigo.
  insert into public.nomes (chave, nome, segredo) values (k, n, s) on conflict (segredo) do update set chave = excluded.chave, nome = excluded.nome;
  return 'ok';
exception when unique_violation then return 'ocupado';
end $$;
revoke all on function public.reservar_nome(text, text) from public;
grant execute on function public.reservar_nome(text, text) to anon, authenticated;

-- Depois de entrar com e-mail: prende o nome deste aparelho à conta, ou traz o nome que a conta já tinha.
create function public.vincular_nome(p_segredo text) returns text language plpgsql security definer set search_path = '' as $$
declare s bytea; u uuid := auth.uid(); r text;
begin
  if u is null or p_segredo is null or char_length(p_segredo) not between 24 and 64 then return null; end if;
  s := sha256(convert_to(p_segredo, 'UTF8'));
  if exists (select 1 from public.nomes where user_id = u) then
    delete from public.nomes where segredo = s and user_id is null;
    if exists (select 1 from public.nomes where segredo = s and user_id <> u) then return null; end if;
    update public.nomes set segredo = s where user_id = u returning nome into r;
  else
    update public.nomes set user_id = u where segredo = s and user_id is null returning nome into r;
  end if;
  return r;
end $$;
revoke all on function public.vincular_nome(text) from public, anon;
grant execute on function public.vincular_nome(text) to authenticated;
