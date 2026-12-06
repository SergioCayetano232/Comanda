import type Stripe from "stripe";
import { leerVariable } from "@/lib/entorno";
import { marcarCancelado, marcarPagado } from "@/lib/pedidos";
import { stripe } from "@/lib/stripe";

// Avisos de Stripe sobre las sesiones de pago.
//   400: la firma no es válida (no viene de Stripe o el secreto no coincide).
//   500: fallo nuestro (base de datos); Stripe lo reintentará.
//   200: recibido, aunque no cambie nada (aviso repetido o de otra web).
export async function POST(request: Request) {
  const secreto = leerVariable("STRIPE_WEBHOOK_SECRET");
  const firma = request.headers.get("stripe-signature");
  if (!firma) return new Response("Falta la firma.", { status: 400 });

  // El cuerpo tal cual llega: la firma se calcula sobre el texto exacto.
  const cuerpo = await request.text();
  let evento: Stripe.Event;
  try {
    evento = stripe().webhooks.constructEvent(cuerpo, firma, secreto);
  } catch {
    return new Response("Firma no válida.", { status: 400 });
  }

  let resultado: string;
  try {
    switch (evento.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        resultado = await marcarPagado(evento.data.object);
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed":
        resultado = await marcarCancelado(evento.data.object);
        break;
      default:
        resultado = "evento no tratado";
    }
  } catch (e) {
    console.error(`Webhook ${evento.type} ${evento.id}:`, e);
    return new Response("Error al procesar el aviso.", { status: 500 });
  }

  console.info(`Webhook ${evento.type} ${evento.id}: ${resultado}`);
  return Response.json({ recibido: true });
}
