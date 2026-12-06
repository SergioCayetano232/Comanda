-- public.rls_auto_enable() no es nuestra: la crea Supabase al activar el RLS
-- automático en las tablas nuevas. Es SECURITY DEFINER y, como cualquier
-- función nueva, trae EXECUTE para public, así que anon y authenticated podían
-- llamarla desde la API (aviso del Security Advisor).
-- La usa el event trigger que activa el RLS, que no necesita este permiso.
--
-- Solo se ejecuta si la función existe, para que la migración no falle en un
-- proyecto que no tenga activado el RLS automático.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable()
      from public, anon, authenticated;
  end if;
end;
$$;

-- Comprobación (después de ejecutar): debe devolver anon y authenticated,
-- las dos con puede_ejecutar = false.
-- select r.rolname,
--   has_function_privilege(r.rolname, 'public.rls_auto_enable()', 'execute') as puede_ejecutar
-- from pg_roles r
-- where r.rolname in ('anon', 'authenticated');
