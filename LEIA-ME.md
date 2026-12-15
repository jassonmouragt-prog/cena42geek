# Cena 42 Geek — bio site + loja + painel admin

## Páginas
- `/` — bio site (WhatsApp, próximo evento, loja, Instagram)
- `/loja.html` — loja com carrinho, pedido finalizado no WhatsApp
- `/admin.html` — painel administrativo (protegido por senha)

## O que o admin faz
- **Produtos:** cadastrar, editar, excluir, ocultar/mostrar, foto (comprimida automaticamente), preço, descrição, tamanhos, ícone, ordem
- **Categorias:** cadastrar, renomear, ordenar, excluir (os produtos ficam "sem categoria")
- **Eventos:** cadastrar vários; o site mostra sempre o próximo evento ativo com data futura
- **Contato:** número do WhatsApp e link do Instagram

## Estrutura
```
index.html, loja.html, admin.html, style.css, data.js, logo.jpg
api/public.js   → dados públicos (GET)
api/img.js      → serve as fotos dos produtos
api/login.js    → login/logout do admin
api/admin.js    → CRUD protegido
api/_lib/       → conexão com o banco e autenticação
schema.sql      → tabelas (já criadas no Neon)
```

## Banco
Neon, projeto **cena42geek** (região São Paulo). Tabelas já criadas, com produtos de exemplo.

## Publicar na Vercel
1. Suba esta pasta para a Vercel (novo projeto, sem framework).
2. Em *Settings → Environment Variables* crie:
   - `DATABASE_URL` — connection string do Neon (console.neon.tech → projeto cena42geek → Connect)
   - `ADMIN_USER` — usuário do painel
   - `ADMIN_PASSWORD` — a senha do cliente para entrar no painel
   - `SESSION_SECRET` — um texto aleatório longo (ex.: gere em https://1password.com/password-generator)
3. Faça o deploy. Pronto: `seusite.vercel.app/admin.html`.

> Rodar localmente: `npm i -g vercel && vercel dev` (as APIs não funcionam abrindo o HTML direto).
