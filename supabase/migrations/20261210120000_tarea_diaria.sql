-- Tarea diaria (src/app/api/tareas/diaria): cancela los pedidos que se quedaron
-- esperando el pago. La sesión de Stripe caduca a los 31 minutos y su aviso ya
-- los cancela; esto es la red por si ese aviso no llegó. Con 35 minutos no
-- se cruza con una sesión que todavía se pueda pagar.
-- Devuelve cuántos pedidos ha cancelado.
create function public.cancelar_pedidos_caducados(minutos integer default 35)
returns integer
language sql
-- Con los permisos de quien la llama (service_role): no hace falta SECURITY DEFINER.
security invoker
set search_path = ''
as $$
  with cancelados as (
    update public.pedidos
    set estado = 'cancelado'
    where estado = 'pendiente_pago'
      and creado_en < pg_catalog.now() - pg_catalog.make_interval(mins => minutos)
    returning id
  )
  select pg_catalog.count(*)::integer from cancelados;
$$;

-- Solo el servidor (clave secreta, rol service_role) puede llamarla.
revoke execute on function public.cancelar_pedidos_caducados(integer) from public, anon, authenticated;
grant execute on function public.cancelar_pedidos_caducados(integer) to service_role;

-- Comprobación (después de ejecutar): debe devolver anon false,
-- authenticated false y service_role true.
-- select r.rolname,
--   has_function_privilege(r.rolname, 'public.cancelar_pedidos_caducados(integer)', 'execute') as puede_ejecutar
-- from pg_roles r
-- where r.rolname in ('anon', 'authenticated', 'service_role')
-- order by r.rolname;
