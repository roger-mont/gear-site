-- Cole este arquivo inteiro em Supabase > SQL Editor > New query > Run.
-- Pode rodar de novo sem problema (é idempotente).

-- 1) Tabela com o conteúdo do site (uma linha só, id = 'principal')
create table if not exists public.site (
  id text primary key,
  dados jsonb not null,
  atualizado timestamptz not null default now()
);

-- 2) Histórico: guarda a versão anterior sempre que alguém publica
create table if not exists public.site_historico (
  n bigserial primary key,
  id text not null,
  dados jsonb not null,
  atualizado timestamptz,
  guardado_em timestamptz not null default now()
);

-- 3) Quem pode editar: só as contas listadas aqui E que entraram com a
--    verificação em duas etapas (aal2). Para incluir alguém:
--    insert into public.editores (user_id, email)
--      select id, email from auth.users where email = 'pessoa@exemplo.com';
create table if not exists public.editores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  criado timestamptz not null default now()
);

-- Funções num schema que NÃO é exposto pela API (ninguém chama por /rpc)
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create or replace function privado.pode_editar() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.editores where user_id = auth.uid());
$$;
revoke all on function privado.pode_editar() from public, anon;
grant execute on function privado.pode_editar() to authenticated;

create or replace function privado.guardar_historico() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.site_historico (id, dados, atualizado) values (old.id, old.dados, old.atualizado);
  -- mantém só as 50 últimas
  delete from public.site_historico where id = old.id and n not in (
    select n from public.site_historico where id = old.id order by n desc limit 50);
  return new;
end $$;
revoke all on function privado.guardar_historico() from public, anon, authenticated;

drop trigger if exists trg_historico on public.site;
create trigger trg_historico before update on public.site
  for each row execute function privado.guardar_historico();

-- 4) Segurança: qualquer pessoa LÊ o site; só editores com 2 etapas ESCREVEM
alter table public.site enable row level security;
alter table public.site_historico enable row level security;
alter table public.editores enable row level security;

drop policy if exists "site_leitura" on public.site;
create policy "site_leitura" on public.site for select using (true);
drop policy if exists "site_inserir" on public.site;
create policy "site_inserir" on public.site for insert to authenticated with check (privado.pode_editar());
drop policy if exists "site_atualizar" on public.site;
create policy "site_atualizar" on public.site for update to authenticated using (privado.pode_editar()) with check (privado.pode_editar());

drop policy if exists "historico_leitura" on public.site_historico;
create policy "historico_leitura" on public.site_historico for select to authenticated using (privado.pode_editar());

-- cada pessoa só consegue ver se ELA MESMA é editora
drop policy if exists "editores_proprio" on public.editores;
create policy "editores_proprio" on public.editores for select to authenticated using (user_id = auth.uid());

-- 5) Fotos: pasta pública "fotos" (só imagens, até 5 MB); só editores enviam.
--    O bucket é público: as fotos abrem pelo endereço, sem regra de leitura
--    (assim ninguém consegue listar todos os arquivos).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "fotos_leitura" on storage.objects;
drop policy if exists "fotos_enviar" on storage.objects;
create policy "fotos_enviar" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and privado.pode_editar());
drop policy if exists "fotos_apagar" on storage.objects;
create policy "fotos_apagar" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and privado.pode_editar());
