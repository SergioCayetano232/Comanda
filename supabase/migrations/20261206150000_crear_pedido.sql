-- crear_pedido: crea un pedido en 'pendiente_pago' con sus líneas en una sola
-- transacción. Si algo falla, no queda ni el pedido ni ninguna línea.
--
-- Recibe solo ids y cantidades: [{"id": "chuleton", "cantidad": 2}, ...].
-- Nombres y precios salen siempre de public.platos, nunca del navegador.
--
-- Errores: el mensaje es para el log; en "hint" va un código que el servidor
-- usa para decidir qué decirle al cliente, y en "detail" los ids afectados.
--   carrito_vacio        lista vacía o que no es una lista
--   carrito_no_valido    líneas mal formadas, cantidades fuera de 1 a 99 o demasiadas líneas
--   plato_repetido       el mismo id en dos líneas
--   plato_no_disponible  ids que no existen o no están disponibles

create function public.crear_pedido(lineas jsonb)
returns jsonb
language plpgsql
-- Con los permisos de quien la llama (service_role): no hace falta SECURITY DEFINER.
security invoker
set search_path = ''
as $$
declare
  v_numero integer;
  v_no_disponibles text[];
  v_total integer;
  v_pedido_id uuid;
begin
  if lineas is null
     or pg_catalog.jsonb_typeof(lineas) <> 'array'
     or pg_catalog.jsonb_array_length(lineas) = 0 then
    raise exception 'El carrito está vacío.'
      using hint = 'carrito_vacio';
  end if;

  v_numero := pg_catalog.jsonb_array_length(lineas);

  -- No hay tantos platos en la carta: más líneas es un carrito manipulado.
  if v_numero > 50 then
    raise exception 'El carrito tiene demasiadas líneas (%).', v_numero
      using hint = 'carrito_no_valido';
  end if;

  -- Cada línea: un objeto con un id de texto y una cantidad entera de 1 a 99.
  -- La expresión regular evita convertir a número algo como 1.5 o 1e9.
  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(lineas) as e(linea)
    where pg_catalog.jsonb_typeof(e.linea) is distinct from 'object'
       or pg_catalog.jsonb_typeof(e.linea -> 'id') is distinct from 'string'
       or pg_catalog.jsonb_typeof(e.linea -> 'cantidad') is distinct from 'number'
       or (e.linea ->> 'cantidad') !~ '^[1-9][0-9]?$'
  ) then
    raise exception 'Hay líneas mal formadas o con cantidades fuera de 1 a 99.'
      using hint = 'carrito_no_valido';
  end if;

  if (
    select count(distinct e.linea ->> 'id')
    from pg_catalog.jsonb_array_elements(lineas) as e(linea)
  ) <> v_numero then
    raise exception 'Hay platos repetidos en el carrito.'
      using hint = 'plato_repetido';
  end if;

  select pg_catalog.array_agg(e.linea ->> 'id')
  into v_no_disponibles
  from pg_catalog.jsonb_array_elements(lineas) as e(linea)
  where not exists (
    select 1
    from public.platos as p
    where p.id = e.linea ->> 'id'
      and p.disponible
  );

  if v_no_disponibles is not null then
    raise exception 'Hay platos que no existen o no están disponibles.'
      using hint = 'plato_no_disponible',
            detail = pg_catalog.array_to_string(v_no_disponibles, ',');
  end if;

  select sum(p.precio_centimos * (e.linea ->> 'cantidad')::integer)
  into v_total
  from pg_catalog.jsonb_array_elements(lineas) as e(linea)
  join public.platos as p on p.id = e.linea ->> 'id';

  insert into public.pedidos (total_centimos)
  values (v_total)
  returning id into v_pedido_id;

  insert into public.lineas_pedido
    (pedido_id, plato_id, nombre, precio_unitario_centimos, cantidad)
  select v_pedido_id, p.id, p.nombre, p.precio_centimos,
         (e.linea ->> 'cantidad')::integer
  from pg_catalog.jsonb_array_elements(lineas) as e(linea)
  join public.platos as p on p.id = e.linea ->> 'id';

  -- Lo que se cobrará, en el orden de la carta, para la sesión de Stripe.
  return pg_catalog.jsonb_build_object(
    'pedido_id', v_pedido_id,
    'total_centimos', v_total,
    'lineas', (
      select pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'plato_id', l.plato_id,
          'nombre', l.nombre,
          'precio_unitario_centimos', l.precio_unitario_centimos,
          'cantidad', l.cantidad
        )
        order by c.orden, p.orden
      )
      from public.lineas_pedido as l
      join public.platos as p on p.id = l.plato_id
      join public.categorias as c on c.id = p.categoria_id
      where l.pedido_id = v_pedido_id
    )
  );
end;
$$;

-- Solo el servidor (clave secreta, rol service_role) puede llamarla.
-- Aunque anon pudiera, no tiene permiso para escribir en pedidos ni en líneas.
revoke execute on function public.crear_pedido(jsonb) from public, anon, authenticated;
grant execute on function public.crear_pedido(jsonb) to service_role;

-- Comprobación (después de ejecutar): debe devolver anon false,
-- authenticated false y service_role true.
-- select r.rolname,
--   has_function_privilege(r.rolname, 'public.crear_pedido(jsonb)', 'execute') as puede_ejecutar
-- from pg_roles r
-- where r.rolname in ('anon', 'authenticated', 'service_role')
-- order by r.rolname;
