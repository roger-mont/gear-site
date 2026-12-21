-- Cole este arquivo inteiro em Supabase > SQL Editor > New query > Run.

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

create or replace function public.guardar_historico() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.site_historico (id, dados, atualizado) values (old.id, old.dados, old.atualizado);
  -- mantém só as 50 últimas
  delete from public.site_historico where id = old.id and n not in (
    select n from public.site_historico where id = old.id order by n desc limit 50);
  return new;
end $$;

drop trigger if exists trg_historico on public.site;
create trigger trg_historico before update on public.site
  for each row execute function public.guardar_historico();

-- 3) Segurança: qualquer pessoa LÊ o site; só quem está logado ESCREVE
alter table public.site enable row level security;
alter table public.site_historico enable row level security;

drop policy if exists "site_leitura" on public.site;
create policy "site_leitura" on public.site for select using (true);
drop policy if exists "site_inserir" on public.site;
create policy "site_inserir" on public.site for insert to authenticated with check (true);
drop policy if exists "site_atualizar" on public.site;
create policy "site_atualizar" on public.site for update to authenticated using (true) with check (true);

drop policy if exists "historico_leitura" on public.site_historico;
create policy "historico_leitura" on public.site_historico for select to authenticated using (true);

-- 4) Fotos: pasta pública "fotos"; só logados enviam
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
  on conflict (id) do update set public = true;

drop policy if exists "fotos_leitura" on storage.objects;
create policy "fotos_leitura" on storage.objects for select using (bucket_id = 'fotos');
drop policy if exists "fotos_enviar" on storage.objects;
create policy "fotos_enviar" on storage.objects for insert to authenticated with check (bucket_id = 'fotos');
drop policy if exists "fotos_apagar" on storage.objects;
create policy "fotos_apagar" on storage.objects for delete to authenticated using (bucket_id = 'fotos');
