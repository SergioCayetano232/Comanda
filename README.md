# Comanda

Comanda es la web de pedidos para recoger de Taberna La Brasa, un asador que me he inventado. Eliges en la carta, pagas con Stripe y el pedido aparece al momento en el panel de la cocina.

La hice para practicar un pago completo, del carrito a la cocina, con la seguridad puesta en la base de datos y no solo en la pantalla.

Puedes abrirla aquí: [comanda-olive.vercel.app](https://comanda-olive.vercel.app)

![La carta en escritorio, con la sección Brasa filtrada y el pedido a la derecha](docs/captura.png)

## Cómo probarla

1. Añade platos y pulsa «Pagar».
2. En Stripe, paga con la tarjeta `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
3. Entra en [/cocina/entrar](https://comanda-olive.vercel.app/cocina/entrar) y pulsa «Entrar como demo». Ahí verás tu pedido y podrás llevarlo hasta «Entregado».

El restaurante es ficticio y los pagos son de prueba, sin cobros reales. La cocina es una demo compartida: puede que veas pedidos de otras personas.

## Qué hace

- Carta con filtro por categoría y carrito que se guarda en el navegador.
- Pago con Stripe Checkout.
- La página del pedido cambia sola de estado cuando llega el pago.
- Panel de cocina en tiempo real, con aviso sonoro opcional.
- Cuenta de demostración para entrar en la cocina sin registrarse.
- Una tarea diaria: cada noche cancela los pedidos que se quedaron sin pagar y deja la cuenta demo como estaba.

La lista completa está en [docs/funciones.md](docs/funciones.md).

## Con qué está hecha

- Next.js 16, React 19 y TypeScript.
- Tailwind CSS 4 y Motion para las animaciones.
- Supabase: Postgres con RLS, Auth y Realtime.
- Stripe Checkout y sus webhooks.
- Playwright para las pruebas y Vercel para publicarla.

## Decisiones

- **Precios calculados en el servidor.** El navegador solo envía ids y cantidades. Una función de Postgres lee los precios de la carta y crea el pedido con sus líneas en una sola transacción.
- **Permisos en la propia base de datos.** Con las claves del navegador no se ve ningún pedido. El personal de cocina solo ve los pedidos pagados y las columnas que usa el panel, y solo puede cambiar el estado.
- **Webhook verificado e idempotente.** Compruebo la firma de Stripe y que el importe coincide con el del pedido. Solo marco como pagado un pedido que sigue pendiente, así que un aviso repetido no cambia nada.
- **Estados que solo avanzan.** Un trigger de Postgres solo deja pasar de pendiente a pagado o cancelado, y de pagado a en preparación, listo y entregado. Da igual quién lo intente: la cocina, el webhook o el editor SQL.

## Ejecutarla en tu ordenador

1. `npm install`.
2. Crea `.env.local` con las variables de [docs/instalacion.md](docs/instalacion.md).
3. Ejecuta las migraciones de `supabase/migrations` en orden y después `supabase/seed.sql`.
4. Reenvía los avisos de Stripe con `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
5. `npm run dev` y abre `http://localhost:3000`.

En [docs/instalacion.md](docs/instalacion.md) está el resto: qué es cada variable, la cuenta de cocina y los eventos de Stripe.

## Pruebas

`npm run test:e2e` lanza las pruebas de Playwright: la carta, el pago, el webhook, la cocina y la tarea diaria.
Crean pedidos en la base de datos, marcados como «Prueba automática», y los dejan en «Entregado».

## Licencia

MIT. Úsalo, cámbialo y compártelo sin problema.
