import type { APIRequestContext, Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { NOMBRE_PRUEBA } from "../src/lib/estados-cocina";

// Preparación y limpieza de los pedidos de las pruebas. Usan las claves
// secretas de .env.local (ver playwright.config.ts), nunca desde el navegador.

function variable(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre} para las pruebas.`);
  return valor;
}

const admin = () =>
  createClient(variable("NEXT_PUBLIC_SUPABASE_URL"), variable("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

let clienteStripe: Stripe | null = null;
const stripe = () =>
  (clienteStripe ??= new Stripe(variable("STRIPE_SECRET_KEY"), {
    apiVersion: "2026-11-18.endive",
  }));

export type LineaCarrito = { id: string; cantidad: number };

export type PedidoPrueba = {
  id: string;
  sesionId: string;
  numero: string;
  total: number;
};

// Céntimos a partir de un precio como «15,50 €».
export function centimos(texto: string): number {
  const limpio = texto.replace(/[^\d,]/g, "").replace(",", ".");
  return Math.round(Number(limpio) * 100);
}

// Pone el carrito en el navegador, pulsa «Pagar» y se queda con el id de la
// sesión de Stripe de la URL. No espera a que cargue la página de Stripe.
export async function pedirDesdeLaWeb(page: Page, lineas: LineaCarrito[]) {
  await page.goto("/");
  await page.evaluate((l) => localStorage.setItem("comanda:carrito", JSON.stringify(l)), lineas);
  await page.goto("/carrito");
  await page.getByRole("button", { name: "Pagar", exact: true }).click();
  await page.waitForURL(/checkout\.stripe\.com/, { waitUntil: "commit", timeout: 30_000 });
  const sesionId = page.url().match(/cs_test_[A-Za-z0-9]+/)?.[0];
  if (!sesionId) throw new Error(`No hay id de sesión en ${page.url()}`);
  return marcarComoPrueba(sesionId);
}

// Le pone el nombre de prueba al pedido de esa sesión, para distinguirlo en el panel.
async function marcarComoPrueba(sesionId: string): Promise<PedidoPrueba> {
  const { data, error } = await admin()
    .from("pedidos")
    .update({ nombre_cliente: NOMBRE_PRUEBA })
    .eq("stripe_checkout_session_id", sesionId)
    .select("id, total_centimos")
    .single();
  if (error) throw new Error(`No se pudo marcar el pedido de ${sesionId}: ${error.message}`);
  return {
    id: data.id,
    sesionId,
    numero: data.id.slice(0, 8).toUpperCase(),
    total: data.total_centimos,
  };
}

export async function leerPedido(id: string) {
  const { data, error } = await admin()
    .from("pedidos")
    .select("estado, pagado_en, total_centimos, nombre_cliente")
    .eq("id", id)
    .single();
  if (error) throw new Error(`No se pudo leer el pedido ${id}: ${error.message}`);
  return data;
}

// Aviso de Stripe «checkout.session.completed» de ese pedido, firmado con el
// secreto real del webhook. Devuelve el cuerpo y su cabecera de firma.
export function avisoDePago(pedido: PedidoPrueba) {
  const cuerpo = JSON.stringify({
    id: `evt_prueba_${Date.now()}`,
    object: "event",
    type: "checkout.session.completed",
    api_version: "2026-11-18.endive",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 0,
    request: null,
    data: {
      object: {
        id: pedido.sesionId,
        object: "checkout.session",
        payment_status: "paid",
        amount_total: pedido.total,
        currency: "eur",
        metadata: { pedido_id: pedido.id },
        payment_intent: null,
      },
    },
  });
  return { cuerpo, firma: firmar(cuerpo) };
}

export function firmar(cuerpo: string): string {
  return stripe().webhooks.generateTestHeaderString({
    payload: cuerpo,
    secret: variable("STRIPE_WEBHOOK_SECRET"),
  });
}

export function enviarAviso(request: APIRequestContext, cuerpo: string, firma?: string) {
  return request.post("/api/stripe/webhook", {
    data: cuerpo,
    headers: {
      "content-type": "application/json",
      ...(firma ? { "stripe-signature": firma } : {}),
    },
  });
}

const SIGUIENTE: Record<string, string> = {
  pendiente_pago: "pagado",
  pagado: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
};

// Limpieza: lleva el pedido paso a paso hasta «entregado» (el trigger de la
// base de datos no deja saltarse pasos) y caduca su sesión de Stripe para que
// nadie la pueda pagar.
export async function llevarAEntregado(pedido: PedidoPrueba) {
  const supabase = admin();
  let { estado } = await leerPedido(pedido.id);
  while (estado !== "entregado") {
    const hacia = SIGUIENTE[estado];
    if (!hacia) throw new Error(`El pedido ${pedido.id} está ${estado}: no se puede entregar.`);
    const cambios =
      hacia === "pagado" ? { estado: hacia, pagado_en: new Date().toISOString() } : { estado: hacia };
    const { error } = await supabase.from("pedidos").update(cambios).eq("id", pedido.id).eq("estado", estado);
    if (error) throw new Error(`No se pudo pasar ${pedido.id} a ${hacia}: ${error.message}`);
    ({ estado } = await leerPedido(pedido.id));
  }
  await stripe()
    .checkout.sessions.expire(pedido.sesionId)
    .catch(() => {
      // Ya caducada o cerrada: no hay nada que hacer.
    });
}
