import "server-only";
import Stripe from "stripe";
import { leerVariable } from "./entorno";

let cliente: Stripe | null = null;

// Se crea al usarlo por primera vez, no al importar el módulo: así el build no
// necesita la clave.
export function stripe(): Stripe {
  cliente ??= new Stripe(leerVariable("STRIPE_SECRET_KEY"), {
    // Fijada: una versión nueva de la API no cambia nada hasta que la subamos
    // a mano junto con el paquete stripe.
    apiVersion: "2026-11-18.endive",
    maxNetworkRetries: 2,
    timeout: 10_000,
  });
  return cliente;
}

export function urlDelSitio(): string {
  return leerVariable("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");
}
