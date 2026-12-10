-- Corre DEPOIS de criares o utilizador em Authentication > Users.
-- Troca o email pelo da barbearia.
insert into public.admins (user_id)
select id from auth.users where email = 'admin@admin.pt'
on conflict do nothing;

-- Tem de devolver pelo menos uma linha:
select u.email from public.admins a join auth.users u on u.id = a.user_id;
