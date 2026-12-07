-- Datos de la carta. Se puede ejecutar más de una vez: actualiza lo que ya existe.
-- Ejecutar después de las dos migraciones de supabase/migrations.
-- En los textos, \u00a0 es un espacio que no se parte: el número no queda
-- separado de su unidad («1 kg», «25 cl»).

insert into public.categorias (id, nombre, orden) values
  ('entrantes', 'Entrantes', 1),
  ('brasa', 'Brasa', 2),
  ('bocadillos', 'Bocadillos', 3),
  ('postres', 'Postres', 4),
  ('bebidas', 'Bebidas', 5)
on conflict (id) do update set
  nombre = excluded.nombre,
  orden = excluded.orden;

insert into public.platos
  (id, categoria_id, nombre, descripcion, precio_centimos, alergenos, orden)
values
  ('croquetas-jamon', 'entrantes', 'Croquetas de jamón',
   'Seis unidades, bechamel de leche fresca.',
   950, array['gluten', 'lacteos', 'huevo']::public.alergeno[], 1),
  ('patatas-bravas', 'entrantes', 'Patatas bravas',
   'Salsa brava de la casa y alioli.',
   650, array['huevo']::public.alergeno[], 2),
  ('pimientos-padron', 'entrantes', 'Pimientos de Padrón',
   'Fritos con sal en escamas.',
   700, '{}', 3),
  ('provoleta', 'entrantes', 'Provoleta a la brasa',
   'Con orégano y aceite de guindilla.',
   850, array['lacteos']::public.alergeno[], 4),
  ('ensalada-tomate', 'entrantes', 'Tomate con ventresca',
   'Tomate de temporada, ventresca de bonito y cebolleta.',
   1100, array['pescado']::public.alergeno[], 5),

  ('chuleton', 'brasa', 'Chuletón de vaca',
   E'1\u00a0kg aprox., madurado 30 días. Para dos.',
   4800, '{}', 1),
  ('costillas-cerdo', 'brasa', 'Costillas de cerdo a la brasa',
   'Glaseadas con miel y mostaza. Con patatas fritas.',
   1590, array['mostaza']::public.alergeno[], 2),
  ('pollo-piezas', 'brasa', 'Pollo a la brasa en piezas',
   'Muslos y alitas adobados con pimentón y limón.',
   1150, '{}', 3),
  ('chorizo-criollo', 'brasa', 'Chorizo criollo',
   'Dos piezas con chimichurri.',
   900, array['sulfitos']::public.alergeno[], 4),
  ('pulpo-brasa', 'brasa', 'Pulpo a la brasa',
   'Tentáculo a la brasa con cachelos y pimentón de la Vera.',
   1900, array['moluscos']::public.alergeno[], 5),

  ('bocadillo-calamares', 'bocadillos', 'Bocadillo de calamares',
   'Pan de barra crujiente y alioli.',
   750, array['gluten', 'moluscos', 'huevo']::public.alergeno[], 1),
  ('pepito-ternera', 'bocadillos', 'Pepito de ternera',
   'Filete a la brasa, pimiento verde y queso.',
   890, array['gluten', 'lacteos']::public.alergeno[], 2),
  ('bocadillo-lomo', 'bocadillos', 'Bocadillo de jamón con tomate',
   'Pan de barra tostado, tomate rallado y aceite de oliva.',
   800, array['gluten']::public.alergeno[], 3),
  ('bocadillo-vegetal', 'bocadillos', 'Vegetal a la brasa',
   'Berenjena, calabacín, pimiento y romesco.',
   750, array['gluten', 'frutos-de-cascara']::public.alergeno[], 4),

  ('tarta-queso', 'postres', 'Tarta de queso',
   'Horneada, cremosa por dentro.',
   600, array['lacteos', 'huevo', 'gluten']::public.alergeno[], 1),
  ('flan-casero', 'postres', 'Flan casero',
   'Con nata montada.',
   450, array['lacteos', 'huevo']::public.alergeno[], 2),
  ('pina-brasa', 'postres', 'Piña a la brasa',
   'Con helado de vainilla.',
   550, array['lacteos']::public.alergeno[], 3),

  ('cana', 'bebidas', 'Caña',
   E'Cerveza de barril, 25\u00a0cl.',
   250, array['gluten']::public.alergeno[], 1),
  ('vino-tinto', 'bebidas', 'Copa de vino tinto',
   'Ribera del Duero, crianza.',
   400, array['sulfitos']::public.alergeno[], 2),
  ('agua', 'bebidas', 'Agua mineral',
   E'Botella de 50\u00a0cl, con vaso y hielo.',
   200, '{}', 3),
  ('refresco', 'bebidas', 'Refresco',
   E'Cola, naranja o limón. 33\u00a0cl.',
   280, '{}', 4)
on conflict (id) do update set
  categoria_id = excluded.categoria_id,
  nombre = excluded.nombre,
  descripcion = excluded.descripcion,
  precio_centimos = excluded.precio_centimos,
  alergenos = excluded.alergenos,
  orden = excluded.orden;

-- Comprobación (después de ejecutar): debe devolver 5 filas en este orden:
-- Entrantes 5, Brasa 5, Bocadillos 4, Postres 3 y Bebidas 4 (21 platos).
-- select c.nombre, count(p.id) as platos
-- from public.categorias c
-- left join public.platos p on p.categoria_id = c.id
-- group by c.id, c.nombre, c.orden
-- order by c.orden;
