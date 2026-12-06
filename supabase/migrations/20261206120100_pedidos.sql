-- Pedidos y sus líneas, listos para la fase 3 (Stripe).
-- Solo el servidor, con la clave secreta (rol service_role), puede leerlos y
-- escribirlos. Desde el navegador no se puede hacer nada con ellos.

create type public.estado_pedido as enum (
  'pendiente_pago',
  'pagado',
  'en_preparacion',
  'listo',
  'entregado',
  'cancelado'
);

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  estado public.estado_pedido not null default 'pendiente_pago',
  total_centimos integer not null check (total_centimos >= 0),
  nombre_cliente text,
  email_cliente text,
  -- Se rellenan en la fase 3 al crear la sesión de pago y al confirmarse.
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  pagado_en timestamptz,
  -- Un pedido que ha pasado por el pago tiene que llevar la fecha del pago.
  constraint pedidos_pagado_con_fecha check (
    estado in ('pendiente_pago', 'cancelado') or pagado_en is not null
  )
);

create table public.lineas_pedido (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null
    references public.pedidos (id) on delete cascade,
  plato_id text not null
    references public.platos (id) on delete restrict,
  -- Copia del nombre y del precio al pagar: si la carta cambia después,
  -- el pedido conserva lo que se cobró.
  nombre text not null,
  precio_unitario_centimos integer not null check (precio_unitario_centimos > 0),
  cantidad integer not null check (cantidad between 1 and 99),
  subtotal_centimos integer
    generated always as (precio_unitario_centimos * cantidad) stored,
  unique (pedido_id, plato_id)
);

-- La búsqueda por pedido ya la cubre el índice del unique (pedido_id, plato_id).
create index lineas_pedido_plato_idx on public.lineas_pedido (plato_id);

-- Mantiene actualizado_en al día en cada cambio del pedido.
-- search_path vacío y nombres completos para que el Security Advisor no la marque.
create function public.marcar_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := pg_catalog.now();
  return new;
end;
$$;

-- Solo la usa el trigger; nadie la necesita llamar desde la API.
revoke execute on function public.marcar_actualizado_en() from public, anon, authenticated;

create trigger pedidos_actualizado_en
  before update on public.pedidos
  for each row
  execute function public.marcar_actualizado_en();

-- RLS activado y sin ninguna política: con las claves del navegador no se ve
-- ni se cambia ninguna fila.
alter table public.pedidos enable row level security;
alter table public.lineas_pedido enable row level security;

revoke all on table public.pedidos, public.lineas_pedido from anon, authenticated;

-- service_role se salta el RLS, pero sin GRANT no puede tocar las tablas.
-- Sin delete a propósito: un pedido no se borra, se pasa a 'cancelado', y así
-- queda constancia de todo lo cobrado aunque falle el código del servidor.
revoke all on table public.pedidos, public.lineas_pedido from service_role;
grant select, insert, update on table public.pedidos, public.lineas_pedido to service_role;

-- Comprobación (después de ejecutar): service_role debe tener SELECT, INSERT y
-- UPDATE en las dos tablas, sin DELETE; anon y authenticated, nada.
-- select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type)
-- from information_schema.role_table_grants
-- where table_schema = 'public' and table_name in ('pedidos', 'lineas_pedido')
--   and grantee in ('anon', 'authenticated', 'service_role')
-- group by table_name, grantee;
