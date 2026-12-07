# Qué hace Comanda

## La carta

- Filtro por categoría. Se guarda en la URL (`?categoria=brasa`), así que se puede compartir, sobrevive a una recarga y el botón atrás vuelve al anterior.
- Al filtrar, las secciones que quedan se recolocan con una animación corta.
- Un bloque con el plato recomendado al principio y una franja con foto al empezar cada categoría.
- Cada plato lleva foto, descripción, precio y alérgenos.
- Al pulsar «Añadir», la foto del plato vuela hasta el pedido y el contador da un salto.

## El pedido y el pago

- El carrito se guarda en el navegador y sobrevive a una recarga.
- En escritorio, el pedido está fijo a la derecha de la carta. En el móvil, una barra abajo con las unidades y el total.
- Cantidades de 1 a 99 por plato, con botones para sumar, restar y eliminar.
- En `/carrito` se revisa el pedido y se paga con Stripe Checkout.
- Al volver de Stripe, la página del pedido muestra el número y el estado, y se actualiza sola hasta que llega el pago y mientras la cocina lo prepara.
- Si el pago se cancela, el carrito se conserva.

## La cocina

- Entrada con cuenta. Solo ve el panel quien está dado de alta como personal en la base de datos.
- Tres columnas: «Nuevos», «En preparación» y «Listos para recoger». Cada pedido avanza un paso con un botón.
- Los pedidos llegan en tiempo real por un canal privado de Supabase Realtime. Si el canal se corta, el panel se recarga al reconectar, al volver a la pestaña y cada minuto.
- Los pedidos nuevos se destacan y pueden sonar, si se activa el sonido.
- Una lista desplegable con los entregados hoy.
- Si dos personas cambian el mismo pedido a la vez, la segunda ve un aviso y la lista actualizada.

## La cuenta de demostración

- «Entrar como demo» entra sin escribir nada.
- Sus datos de acceso se ven en la página, así que cualquiera podría cambiarlos. Si el botón no puede entrar, el servidor los restablece y lo vuelve a intentar.

## La tarea diaria

- Vercel la lanza cada noche en `/api/tareas/diaria`, protegida con `CRON_SECRET`.
- Cancela los pedidos que llevan más de 35 minutos sin pagar y restablece la cuenta demo.

## Accesibilidad y movimiento

- Todo se puede usar con el teclado, y el foco no se pierde cuando un botón desaparece.
- Los cambios de total y de estado se anuncian al lector de pantalla.
- Con «reducir movimiento» no hay animaciones, y las ascuas de la cabecera empiezan en pausa.
- Las animaciones de la cabecera se pueden pausar, y la elección se recuerda.

## Pruebas

- Pruebas de extremo a extremo con Playwright: el filtro, el carrito, el paso a Stripe, el webhook (firmado, repetido y con firma falsa), el panel de cocina y la tarea diaria.
