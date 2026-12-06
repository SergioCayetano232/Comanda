-- Panel de cocina: lista de personal, permisos del personal sobre los pedidos,
-- cambios de estado solo hacia delante, historial y avisos en tiempo real.
--
-- El esquema «privado» no está publicado en la API de Supabase (no lo añadas a
-- «Exposed schemas»): lo que hay en él no se puede leer ni llamar desde fuera.

create schema privado;
revoke all on schema privado from public;
-- authenticated necesita usar el esquema para que las políticas puedan llamar
-- a privado.es_personal(); no tiene permisos sobre sus tablas.
grant usage on schema privado to authenticated;

-- ─── Personal ──────────────────────────────────────────────────────────────

-- Quién puede entrar al panel. Las cuentas se crean a mano en Supabase Auth y
-- se añaden aquí desde el SQL Editor. Una cuenta que no esté aquí, o que esté
-- con activo = false, no ve ni cambia nada aunque tenga sesión.
create table privado.personal (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (length(trim(nombre)) > 0),
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

alter table privado.personal enable row level security;
revoke all on table privado.personal from public, anon, authenticated, service_role;

-- ¿La sesión actual es de alguien del personal activo?
-- SECURITY DEFINER porque authenticated no puede leer privado.personal.
create function privado.es_personal()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from privado.personal as p
    where p.usuario_id = (select auth.uid())
      and p.activo
  );
$$;

revoke execute on function privado.es_personal() from public, anon;
grant execute on function privado.es_personal() to authenticated;

-- Para que el servidor de Next lo pregunte con supabase.rpc('soy_personal'):
-- la API solo llama a funciones de public. No es SECURITY DEFINER.
create function public.soy_personal()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select privado.es_personal();
$$;

revoke execute on function public.soy_personal() from public, anon;
grant execute on function public.soy_personal() to authenticated;

-- ─── Cambios de estado ─────────────────────────────────────────────────────

-- Los únicos cambios de estado posibles, para cualquiera (personal, webhook o
-- SQL Editor):
--   pendiente_pago → pagado | cancelado    (webhook de Stripe)
--   pagado → en_preparacion → listo → entregado    (cocina)
-- Un pedido pagado no se cancela ni vuelve atrás.
create function privado.validar_cambio_estado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.estado = old.estado then
    return new;
  end if;

  if (old.estado = 'pendiente_pago' and new.estado in ('pagado', 'cancelado'))
     or (old.estado = 'pagado' and new.estado = 'en_preparacion')
     or (old.estado = 'en_preparacion' and new.estado = 'listo')
     or (old.estado = 'listo' and new.estado = 'entregado') then
    return new;
  end if;

  raise exception 'Cambio de estado no permitido: % → %', old.estado, new.estado
    using errcode = 'check_violation', hint = 'cambio_no_permitido';
end;
$$;

create trigger pedidos_validar_cambio_estado
  before update of estado on public.pedidos
  for each row
  execute function privado.validar_cambio_estado();

-- Quién cambió cada pedido y cuándo. usuario_id vacío: lo cambió el webhook.
create table privado.historial_pedidos (
  id bigint generated always as identity primary key,
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  de public.estado_pedido not null,
  a public.estado_pedido not null,
  usuario_id uuid references auth.users (id) on delete set null,
  en timestamptz not null default now()
);

create index historial_pedidos_pedido_idx on privado.historial_pedidos (pedido_id);

alter table privado.historial_pedidos enable row level security;
revoke all on table privado.historial_pedidos from public, anon, authenticated, service_role;

-- Tras cada cambio de estado: lo apunta en el historial y avisa al canal
-- privado «cocina» de Realtime. El aviso solo lleva el id y el estado; el
-- panel pide después el pedido al servidor, que lo lee con RLS.
-- SECURITY DEFINER porque ni el personal ni el webhook pueden escribir en el
-- historial ni en realtime.messages.
create function privado.registrar_cambio_estado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.estado is not distinct from old.estado then
    return null;
  end if;

  insert into privado.historial_pedidos (pedido_id, de, a, usuario_id)
  values (new.id, old.estado, new.estado, (select auth.uid()));

  if new.estado in ('pagado', 'en_preparacion', 'listo', 'entregado') then
    -- Un fallo de Realtime no debe impedir marcar un pedido como pagado.
    begin
      perform realtime.send(
        pg_catalog.jsonb_build_object('pedido_id', new.id, 'estado', new.estado),
        'cambio_estado',
        'cocina',
        true
      );
    exception when others then
      raise warning 'No se pudo avisar a la cocina del pedido %: %', new.id, sqlerrm;
    end;
  end if;

  return null;
end;
$$;

revoke execute on function privado.registrar_cambio_estado() from public, anon, authenticated;

create trigger pedidos_registrar_cambio_estado
  after update of estado on public.pedidos
  for each row
  execute function privado.registrar_cambio_estado();

-- ─── Permisos del personal (rol authenticated) ─────────────────────────────

-- Solo las columnas que usa el panel: sin email ni ids de Stripe.
grant select (id, estado, total_centimos, nombre_cliente, creado_en, pagado_en, actualizado_en)
  on table public.pedidos to authenticated;
-- Lo único que el personal puede cambiar es el estado: ni precios ni totales.
grant update (estado) on table public.pedidos to authenticated;

grant select (id, pedido_id, nombre, cantidad)
  on table public.lineas_pedido to authenticated;

-- Para la lista de «hoy», ordenada por la hora del pago.
create index pedidos_pagado_en_idx on public.pedidos (pagado_en);

-- (select …) hace que la función se evalúe una vez por consulta, no por fila.
create policy "El personal ve los pedidos pagados"
  on public.pedidos
  for select
  to authenticated
  using (
    (select privado.es_personal())
    and estado in ('pagado', 'en_preparacion', 'listo', 'entregado')
  );

-- using: el pedido antes del cambio; with check: el pedido después.
-- Con el trigger, solo quedan los tres pasos de la cocina, uno a uno.
create policy "El personal avanza el estado de los pedidos"
  on public.pedidos
  for update
  to authenticated
  using (
    (select privado.es_personal())
    and estado in ('pagado', 'en_preparacion', 'listo')
  )
  with check (
    (select privado.es_personal())
    and estado in ('en_preparacion', 'listo', 'entregado')
  );

-- Las líneas de un pedido se ven si se ve su pedido (la subconsulta también
-- pasa por la política de pedidos).
create policy "El personal ve las líneas de los pedidos pagados"
  on public.lineas_pedido
  for select
  to authenticated
  using (
    (select privado.es_personal())
    and exists (
      select 1 from public.pedidos as p where p.id = lineas_pedido.pedido_id
    )
  );

-- ─── Realtime ──────────────────────────────────────────────────────────────

-- Solo el personal activo puede escuchar el canal privado «cocina». No hay
-- política de insert: nadie puede mandar avisos falsos al canal desde la API.
create policy "El personal escucha el canal de cocina"
  on realtime.messages
  for select
  to authenticated
  using (
    (select realtime.topic()) = 'cocina'
    and realtime.messages.extension = 'broadcast'
    and (select privado.es_personal())
  );

-- Comprobación (después de ejecutar): debe devolver 4 filas, las políticas
-- del personal en lineas_pedido, pedidos (SELECT y UPDATE) y realtime.messages.
-- select schemaname, tablename, policyname, cmd
-- from pg_policies
-- where policyname ilike '%personal%'
-- order by schemaname, tablename, cmd;
