-- Carta: el bocadillo de lomo con queso pasa a ser de jamón con tomate, y el
-- agua dice que se sirve con vaso y hielo.
-- Se conserva el id para no romper carritos guardados ni el orden de la carta.
-- Los pedidos antiguos no cambian: cada línea guarda su propio nombre.
update public.platos
set
  nombre = 'Bocadillo de jamón con tomate',
  descripcion = 'Pan de barra tostado, tomate rallado y aceite de oliva.',
  precio_centimos = 800,
  alergenos = array['gluten']::public.alergeno[]
where id = 'bocadillo-lomo';

-- El agua se sirve con vaso y hielo, como en la foto.
update public.platos
set descripcion = E'Botella de 50\u00a0cl, con vaso y hielo.'
where id = 'agua';

-- Comprobación (después de ejecutar): debe devolver 2 filas: el bocadillo con
-- el nombre nuevo y solo gluten en alérgenos, y el agua con la descripción nueva.
-- select id, nombre, descripcion, precio_centimos, alergenos
-- from public.platos
-- where id in ('bocadillo-lomo', 'agua');
