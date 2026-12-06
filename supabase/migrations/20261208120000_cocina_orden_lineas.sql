-- Panel de cocina: las líneas de cada pedido se muestran en el orden de la
-- carta (categoría y plato), no por orden alfabético.

-- El personal necesita saber de qué plato es cada línea. plato_id es el id
-- público del plato: no revela nada que no esté ya en la carta.
grant select (plato_id) on table public.lineas_pedido to authenticated;

-- La carta pública solo enseña los platos disponibles. El personal los ve
-- todos, para ordenar también las líneas de un plato retirado después del
-- pedido. Se suma a la política pública (las políticas se combinan con OR).
create policy "El personal ve todos los platos"
  on public.platos
  for select
  to authenticated
  using ((select privado.es_personal()));

-- Comprobación (después de ejecutar): debe devolver 5 filas, ahora también
-- la política de platos.
-- select schemaname, tablename, policyname, cmd
-- from pg_policies
-- where policyname ilike '%personal%'
-- order by schemaname, tablename, cmd;
