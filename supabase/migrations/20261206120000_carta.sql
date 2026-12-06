-- Carta: categorías y platos.
-- Lectura pública desde la API; nadie puede escribir en ellas con las claves
-- del navegador. Los datos se cargan con supabase/seed.sql.

-- Los 14 alérgenos de declaración obligatoria (Reglamento UE 1169/2011).
-- Los nombres para mostrar están en src/data/carta.ts.
create type public.alergeno as enum (
  'gluten',
  'crustaceos',
  'huevo',
  'pescado',
  'cacahuetes',
  'soja',
  'lacteos',
  'frutos-de-cascara',
  'apio',
  'mostaza',
  'sesamo',
  'sulfitos',
  'altramuces',
  'moluscos'
);

create table public.categorias (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nombre text not null check (length(trim(nombre)) > 0),
  orden smallint not null default 0
);

create table public.platos (
  -- Identificador legible ('chuleton'): lo usan el carrito guardado en el
  -- navegador y las fotos de src/data/fotos.ts.
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nombre text not null check (length(trim(nombre)) > 0),
  descripcion text not null default '',
  categoria_id text not null
    references public.categorias (id) on update cascade on delete restrict,
  -- En céntimos, para no arrastrar errores de redondeo.
  precio_centimos integer not null check (precio_centimos > 0),
  alergenos public.alergeno[] not null default '{}',
  orden smallint not null default 0,
  -- Un plato no disponible no se ve en la carta, pero no se borra.
  disponible boolean not null default true,
  creado_en timestamptz not null default now()
);

create index platos_categoria_orden_idx
  on public.platos (categoria_id, orden);

-- RLS: el proyecto lo activa por defecto, pero se deja explícito.
alter table public.categorias enable row level security;
alter table public.platos enable row level security;

-- Permisos: primero se quita todo y luego se da solo la lectura.
revoke all on table public.categorias, public.platos from anon, authenticated;
grant select on table public.categorias, public.platos to anon, authenticated;

-- El servidor leerá los precios con la clave secreta al crear pedidos (fase 3).
grant select on table public.categorias, public.platos to service_role;

create policy "Cualquiera puede leer las categorías"
  on public.categorias
  for select
  to anon, authenticated
  using (true);

create policy "Cualquiera puede leer los platos disponibles"
  on public.platos
  for select
  to anon, authenticated
  using (disponible);

-- Comprobación (después de ejecutar): debe devolver 2 filas con rowsecurity = true.
-- select tablename, rowsecurity from pg_tables
-- where schemaname = 'public' and tablename in ('categorias', 'platos');
