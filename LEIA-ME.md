# Barbearia Clandestina — como publicar

## Ligar a base de dados (uma vez, cerca de 10 minutos)
1. Em https://supabase.com cria uma conta e um projeto (região na Europa).
2. **SQL Editor** → cola tudo o que está em `supabase/1-base-de-dados.sql` → **Run**.
3. **Authentication → Users → Add user**: o email da barbearia e uma palavra-passe forte (marca "Auto Confirm User").
4. **SQL Editor** → abre `supabase/2-dar-acesso-admin.sql`, troca o email pelo do passo 3 → **Run**.
5. Nas definições de Authentication, desliga o registo de novos utilizadores.
6. Copia o **Project URL** e a chave **anon / publishable** para `assets/js/cloud-config.js`.
   Nunca uses a chave `service_role` / `secret`.
7. Envia a pasta toda para o alojamento, substituindo a versão antiga. Apaga lá o `assets/js/tailwind-config.js`.

O painel fica em `dashboard.html` e entra-se com o email e a palavra-passe do passo 3.

## Se mudares o desenho das páginas
O CSS do Tailwind já vem compilado. Se acrescentares classes novas, corre na pasta do projeto:

    npx tailwindcss@3 -c ferramentas/site.config.js -i ferramentas/in.css -o assets/css/tailwind.css --minify
    npx tailwindcss@3 -c ferramentas/dash.config.js -i ferramentas/in.css -o assets/css/tailwind-dashboard.css --minify

## Notas
- `assets/data/site-data.json` é a cópia de reserva que o site mostra se a base de dados não responder.
  Atualiza-a de vez em quando com o botão "Cópia de segurança" do painel.
- No plano gratuito, o Supabase pausa projetos com pouca atividade durante 7 dias.
- Por resolver antes de publicar: licença comercial da fonte Royal King; nome legal e NIF nos Termos.
