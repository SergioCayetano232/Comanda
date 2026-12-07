# Ejecutar Comanda en tu ordenador

Hace falta:
- Node 20.9 o posterior;
- un proyecto de Supabase;
- una cuenta de Stripe en modo de prueba;
- la [CLI de Stripe](https://docs.stripe.com/stripe-cli).

## 1. Dependencias

```bash
npm install
```

## 2. Variables de entorno

Crea `.env.local` en la raíz con estas variables:

| Variable | Qué es |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | La dirección de la web, sin barra al final. En local, `http://localhost:3000`. |
| `NEXT_PUBLIC_SUPABASE_URL` | La URL del proyecto de Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | La clave publicable de Supabase. |
| `SUPABASE_SECRET_KEY` | La clave secreta de Supabase. Solo la usa el servidor. |
| `STRIPE_SECRET_KEY` | La clave secreta de Stripe, la de modo de prueba. |
| `STRIPE_WEBHOOK_SECRET` | El secreto que da `stripe listen` (paso 5). |
| `CRON_SECRET` | Opcional. Protege la tarea diaria. |
| `COCINA_DEMO_ID` | Opcional. El id del usuario de la cuenta demo. |
| `COCINA_DEMO_EMAIL` | Opcional. El correo de la cuenta demo. |
| `COCINA_DEMO_CONTRASENA` | Opcional. La contraseña de la cuenta demo. |

Sin las tres `COCINA_DEMO_*` no aparece el botón «Entrar como demo».

## 3. Base de datos

En el SQL Editor de Supabase, ejecuta las migraciones de `supabase/migrations` en este orden:

1. `20261206120000_carta.sql`
2. `20261206120100_pedidos.sql`
3. `20261206130000_revocar_rls_auto_enable.sql`
4. `20261206150000_crear_pedido.sql`
5. `20261207120000_cocina.sql`
6. `20261208120000_cocina_orden_lineas.sql`
7. `20261209120000_bocadillo_jamon.sql`
8. `20261210120000_tarea_diaria.sql`

Después ejecuta `supabase/seed.sql`, que carga la carta. Se puede repetir sin problema.

El esquema `privado` no debe estar en «Exposed schemas», en la configuración de la API de Supabase.

## 4. Cuenta de cocina

Las cuentas no se registran desde la web:

1. En Supabase, crea el usuario en Authentication → Users → Add user.
2. Dalo de alta como personal desde el SQL Editor, con su id:

```sql
insert into privado.personal (usuario_id, nombre)
values ('<id del usuario>', 'Cocina');
```

Una cuenta que no esté en `privado.personal` puede iniciar sesión, pero no ve ningún pedido.

La cuenta demo se crea igual. Después pon su id, su correo y su contraseña en las variables `COCINA_DEMO_*`.

## 5. Avisos de Stripe

En otra terminal, reenvía los avisos de Stripe al servidor local:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired,checkout.session.async_payment_failed
```

Copia el secreto que muestra (`whsec_…`) en `STRIPE_WEBHOOK_SECRET`. Déjala abierta mientras pruebas pagos.

## 6. Arrancar

```bash
npm run dev
```

Abre `http://localhost:3000`.

## Pruebas

```bash
npm run test:e2e
```

- Las pruebas hacen un build y lo arrancan en el puerto 3123, con Google Chrome.
- Usan las variables de `.env.local` y crean pedidos en tu proyecto de Supabase, marcados como «Prueba automática». Al acabar, los dejan en «Entregado».
- La prueba de la tarea diaria con clave se salta si no hay `CRON_SECRET`.
