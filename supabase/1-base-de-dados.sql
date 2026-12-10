-- ============================================================
-- BARBEARIA CLANDESTINA • BASE DE DADOS (Supabase)
-- Cola este ficheiro inteiro no "SQL Editor" e carrega em Run.
-- Pode ser corrido mais do que uma vez sem apagar os teus dados.
-- ============================================================

-- Conteúdo do site (barbeiros, serviços, fotos e avaliações)
create table if not exists public.site_items (
  collection text not null check (collection in ('barbers','services','photos','feedbacks')),
  id         text not null,
  position   integer not null default 0,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

-- Quem pode alterar o site. Só se adiciona gente aqui pelo SQL Editor.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.site_items enable row level security;
alter table public.admins     enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

revoke all on public.admins from anon, authenticated;
revoke all on public.site_items from anon, authenticated;
grant select on public.site_items to anon, authenticated;
grant insert, update, delete on public.site_items to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "leitura publica" on public.site_items;
create policy "leitura publica" on public.site_items for select using (true);

drop policy if exists "escrita so admins" on public.site_items;
create policy "escrita so admins" on public.site_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Grava uma lista inteira de uma só vez (tudo ou nada)
create or replace function public.replace_collection(p_collection text, p_items jsonb)
returns void language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Sem permissao' using errcode = '42501';
  end if;
  delete from public.site_items where collection = p_collection;
  insert into public.site_items (collection, id, position, data)
  select p_collection, item ->> 'id', (ord - 1)::int, item
  from jsonb_array_elements(p_items) with ordinality as t(item, ord);
end $$;

revoke all on function public.replace_collection(text, jsonb) from public, anon;
grant execute on function public.replace_collection(text, jsonb) to authenticated;

-- ============================================================
-- FOTOGRAFIAS: pasta "fotos" (leitura pública, escrita só admins)
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "fotos admins" on storage.objects;
create policy "fotos admins" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and public.is_admin())
  with check (bucket_id = 'fotos' and public.is_admin());

-- ============================================================
-- DADOS INICIAIS (só entram se a tabela estiver vazia)
-- ============================================================
insert into public.site_items (collection, id, position, data)
select * from (values
  ('barbers', 'barber-1', 0, $j${"id": "barber-1", "chair": "CADEIRA 01", "name": "EDUARDO", "badge": "MESTRE BARBEIRO", "photo": "assets/images/eduardo.jpeg", "photoPosition": "object-[50%_32%]", "bookingUrl": "https://buk.pt/barbearia-clandestina", "icon": "fa-scissors", "borderTopColor": "border-t-white", "specialty": "Especialista em Degradê & Fade Cirúrgico"}$j$::jsonb),
  ('barbers', 'barber-2', 1, $j${"id": "barber-2", "chair": "CADEIRA 02", "name": "FÁBIO", "badge": "MESTRE BARBEIRO", "photo": "assets/images/fabio.jpeg", "photoPosition": "object-[50%_28%]", "bookingUrl": "https://buk.pt/barbearia-clandestina", "icon": "fa-bolt", "borderTopColor": "border-t-neutral-400", "specialty": "Mestre em Barboterapia & Toalha Quente"}$j$::jsonb),
  ('barbers', 'barber-3', 2, $j${"id": "barber-3", "chair": "CADEIRA 03", "name": "PEDRO", "badge": "MESTRE BARBEIRO", "photo": "assets/images/pedro.jpeg", "photoPosition": "object-[50%_36%]", "bookingUrl": "https://buk.pt/barbearia-clandestina", "icon": "fa-fire", "borderTopColor": "border-t-neutral-400", "specialty": "Cortes Modernos, Texturização & Tesoura"}$j$::jsonb),
  ('services', 'srv-1', 0, $j${"id": "srv-1", "order": 1, "numberTag": "#01 • CORTE", "badge": "[CLIPPER & TESOURA]", "name": "CORTE", "price": 15, "note": "máquina & tesoura", "description": "Corte de cabelo à máquina ou tesoura. Fade, taper fade, low fade, high fade… ou simplesmente um clássico à tesoura.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR CORTE", "highlighted": false, "steam": false}$j$::jsonb),
  ('services', 'srv-2', 1, $j${"id": "srv-2", "order": 2, "numberTag": "#02 • DUPLO", "badge": "[CORTE + BARBA]", "name": "CORTE + BARBA", "price": 21, "note": "", "description": "O combo clássico, corte completo acompanhado de aparar, desenhar ou desfazer a barba com toalha quente.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR CORTE + BARBA", "highlighted": false, "steam": true}$j$::jsonb),
  ('services', 'srv-3', 2, $j${"id": "srv-3", "order": 3, "numberTag": "#03 • COMBO VIP", "badge": "[OZONO & NAVALHA]", "name": "CORTE + BARBOTERAPIA", "price": 23, "note": "experiência completa", "description": "Cuidado supremo. Corte de cabelo aliado à experiência da barboterapia, com toalha quente, vaporizador de ozono e bálsamos para um melhor cuidado do pêlo.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR COMBO VIP", "highlighted": true, "steam": true}$j$::jsonb),
  ('services', 'srv-4', 3, $j${"id": "srv-4", "order": 4, "numberTag": "#04 • BARBA", "badge": "[TOALHA QUENTE]", "name": "BARBA (C/ TOALHA QUENTE)", "price": 8, "note": "ritual tradicional", "description": "Ritual tradicional com toalha quente aromática para relaxamento dos poros, desenho detalhado de linhas com lâmina afiada e bálsamo refrescante.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR BARBA", "highlighted": false, "steam": false}$j$::jsonb),
  ('services', 'srv-5', 4, $j${"id": "srv-5", "order": 5, "numberTag": "#05 • SÉNIOR", "badge": "[+60 ANOS]", "name": "CORTE DE CABELO SÉNIOR", "price": 12, "note": "tarifa especial +60", "description": "Corte clássico tanto de máquina como de tesoura para os mais clientes senior (+60 anos).", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR SÉNIOR", "highlighted": false, "steam": false}$j$::jsonb),
  ('services', 'srv-6', 5, $j${"id": "srv-6", "order": 6, "numberTag": "#06 • TERAPIA", "badge": "[OZONO & BÁLSAMO]", "name": "BARBOTERAPIA", "price": 11, "note": "vapor & ozono", "description": "Definição e desenho da barba, aliado a toalha quente, bálsamos, óleo e vaporizador de ozono.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR BARBOTERAPIA", "highlighted": false, "steam": true}$j$::jsonb),
  ('services', 'srv-7', 6, $j${"id": "srv-7", "order": 7, "numberTag": "#07 • CUIDADO TOTAL", "badge": "[CABELO + PELE]", "name": "CORTE + TRATAMENTO DE ROSTO", "price": 34, "note": "cabelo & pele", "description": "Corte de cabelo aliado a tratamento de rosto, incluindo limpeza de pele, oxigenação da pele, máscara góji, creme hidratante…", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR TRATAMENTO TOTAL", "highlighted": false, "steam": true}$j$::jsonb),
  ('services', 'srv-8', 7, $j${"id": "srv-8", "order": 8, "numberTag": "#08 • SKINCARE", "badge": "[SPA MASCULINO]", "name": "TRATAMENTO DE ROSTO", "price": 21, "note": "skincare masculino", "description": "Limpeza da pele feita através de esfoliação, oxigenação da pele, máscara góji e de vitaminas, creme hidratante e bálsamo.", "bookingUrl": "https://buk.pt/barbearia-clandestina", "bookingText": "MARCAR TRATAMENTO DE ROSTO", "highlighted": false, "steam": true}$j$::jsonb),
  ('photos', 'photo-default-1', 0, $j${"id": "photo-default-1", "src": "assets/images/5_anos.jpg", "title": "5 ANOS EM ABRANTES", "caption": "5 Anos de Barbearia Clandestina em Abrantes", "pinned": false}$j$::jsonb),
  ('photos', 'photo-default-2', 1, $j${"id": "photo-default-2", "src": "assets/images/arte_tesoura.jpg", "title": "ARTE NA TESOURA", "caption": "A Arte e o Detalhe da Tesoura de Barbeiro", "pinned": false}$j$::jsonb),
  ('photos', 'photo-default-3', 2, $j${"id": "photo-default-3", "src": "assets/images/life_clandestina.jpg", "title": "O ESPAÇO REAL", "caption": "Ambiente da Barbearia Clandestina", "pinned": false}$j$::jsonb),
  ('photos', 'photo-default-4', 3, $j${"id": "photo-default-4", "src": "assets/images/cartao_cliente.jpeg", "title": "CADERNETA & LEALDADE", "caption": "Cartão Cliente e Sistema de Lealdade", "pinned": false}$j$::jsonb)
) as seed(collection, id, position, data)
where not exists (select 1 from public.site_items);
