-- Cena 42 Geek — esquema do banco (Neon / Postgres)
create table if not exists categorias (
  id serial primary key,
  nome text not null unique,
  ordem int not null default 0
);

create table if not exists produtos (
  id serial primary key,
  nome text not null,
  descricao text not null default '',
  preco numeric(10,2) not null default 0,
  categoria_id int references categorias(id) on delete set null,
  icone text not null default '👾',
  img text,                       -- imagem comprimida (data URL), servida por /api/img
  tamanhos text[] not null default '{}',
  ativo boolean not null default true,
  ordem int not null default 0,
  atualizado_em timestamptz not null default now()
);

create table if not exists eventos (
  id serial primary key,
  nome text not null,
  data timestamptz not null,
  local text not null default '',
  stand text not null default '',
  link text not null default '',
  ativo boolean not null default true
);

create table if not exists config (
  chave text primary key,
  valor text not null
);

insert into config (chave, valor) values
  ('whatsapp', '558496589171'),
  ('instagram', 'https://www.instagram.com/cena42geek/')
on conflict (chave) do nothing;
